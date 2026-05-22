import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create Services
  const service1 = await prisma.service.upsert({
    where: { name: 'Service 1' },
    update: {},
    create: { name: 'Service 1' },
  })
  const service2 = await prisma.service.upsert({
    where: { name: 'Service 2' },
    update: {},
    create: { name: 'Service 2' },
  })
  const service3 = await prisma.service.upsert({
    where: { name: 'Service 3' },
    update: {},
    create: { name: 'Service 3' },
  })

  // Create 8 Providers
  for (let i = 1; i <= 8; i++) {
    await prisma.provider.upsert({
      where: { name: `Provider ${i}` },
      update: {},
      create: { name: `Provider ${i}`, monthlyQuota: 10, leadsReceived: 0 },
    })
  }

  // Get all providers
  const providers = await prisma.provider.findMany({ orderBy: { id: 'asc' } })

  // Eligible pool providers per service (excluding mandatory ones)
  // Service 1 pool: Providers 2, 3, 4
  // Service 2 pool: Providers 6, 7, 8
  // Service 3 pool: Providers 2, 3, 5, 6, 7, 8

  const pools: { serviceId: number; providerIds: number[] }[] = [
    {
      serviceId: service1.id,
      providerIds: [providers[1].id, providers[2].id, providers[3].id],
    },
    {
      serviceId: service2.id,
      providerIds: [providers[5].id, providers[6].id, providers[7].id],
    },
    {
      serviceId: service3.id,
      providerIds: [
        providers[1].id,
        providers[2].id,
        providers[4].id,
        providers[5].id,
        providers[6].id,
        providers[7].id,
      ],
    },
  ]

  // Create AllocationState for each pool provider
  for (const pool of pools) {
    for (const providerId of pool.providerIds) {
      await prisma.allocationState.upsert({
        where: {
          serviceId_providerId: {
            serviceId: pool.serviceId,
            providerId,
          },
        },
        update: {},
        create: {
          serviceId: pool.serviceId,
          providerId,
          lastAssigned: new Date(0), // epoch = never assigned
        },
      })
    }
  }

  console.log('✅ Seed complete!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })