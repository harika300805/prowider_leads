import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { assignProviders } from '@/lib/allocate'

export async function POST() {
  try {
    const services = await prisma.service.findMany()

    const promises = Array.from({ length: 10 }, (_, i) => {
      const uniquePhone = `${6 + (i % 4)}${String(Date.now()).slice(-8)}${i}`
      const phone = uniquePhone.slice(0, 10)

      return prisma.lead
        .create({
          data: {
            name: `Test User ${i + 1}`,
            phone,
            city: 'Test City',
            serviceId: services[i % services.length].id,
            description: 'Concurrency test lead',
          },
        })
        .then((lead) => assignProviders(lead.id, lead.serviceId))
    })

    await Promise.all(promises)

    return NextResponse.json({ success: true, message: '10 leads created concurrently' })
  } catch (err: unknown) {
    console.error(err)
    const errorMessage = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}