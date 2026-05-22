import { prisma } from './prisma'

const MANDATORY: Record<number, number[]> = {
  1: [1],
  2: [5],
  3: [1, 4],
}

const POOLS: Record<number, number[]> = {
  1: [2, 3, 4],
  2: [6, 7, 8],
  3: [2, 3, 5, 6, 7, 8],
}

export async function assignProviders(
  leadId: number,
  serviceId: number
): Promise<void> {
  // Use advisory lock to serialize allocation (prevents concurrent quota violations)
  await prisma.$transaction(
    async (tx) => {
      // Acquire advisory lock — only one allocation runs at a time
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(12345)`

      const service = await tx.service.findUnique({ where: { id: serviceId } })
      if (!service) throw new Error('Service not found')

      const servicePos = parseInt(service.name.split(' ')[1])
      const mandatoryNums = MANDATORY[servicePos] || []
      const poolNums = POOLS[servicePos] || []

      // Fresh read after lock acquired
      const allProviders = await tx.provider.findMany({ orderBy: { id: 'asc' } })
      const providerByNum = (num: number) => allProviders[num - 1]

      const assignedProviderIds: number[] = []

      // Step 1: Mandatory providers
      for (const num of mandatoryNums) {
        const provider = providerByNum(num)
        if (provider && provider.leadsReceived < provider.monthlyQuota) {
          assignedProviderIds.push(provider.id)
        }
      }

      // Step 2: Fill remaining from pool via fair rotation
      const slotsNeeded = 3 - assignedProviderIds.length

      if (slotsNeeded > 0) {
        const poolProviderIds = poolNums
          .map((n) => providerByNum(n)?.id)
          .filter(Boolean) as number[]

        const allocationStates = await tx.allocationState.findMany({
          where: {
            serviceId,
            providerId: { in: poolProviderIds },
          },
          orderBy: { lastAssigned: 'asc' },
          include: { provider: true },
        })

        let filled = 0
        for (const state of allocationStates) {
          if (filled >= slotsNeeded) break
          if (assignedProviderIds.includes(state.providerId)) continue
          if (state.provider.leadsReceived >= state.provider.monthlyQuota) continue
          assignedProviderIds.push(state.providerId)
          filled++
        }
      }

      if (assignedProviderIds.length === 0) {
        throw new Error('No providers available')
      }

      // Step 3: Create assignments and update counts
      for (const providerId of assignedProviderIds) {
        await tx.leadAssignment.create({
          data: { leadId, providerId },
        })

        await tx.provider.update({
          where: { id: providerId },
          data: { leadsReceived: { increment: 1 } },
        })

        const isPoolProvider = poolNums
          .map((n) => allProviders[n - 1]?.id)
          .includes(providerId)

        if (isPoolProvider) {
          await tx.allocationState.updateMany({
            where: { serviceId, providerId },
            data: { lastAssigned: new Date() },
          })
        }
      }
    },
    {
      timeout: 30000,
      maxWait: 15000,
    }
  )
}