import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { assignProviders } from '@/lib/allocate'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(1),
  phone: z.string().min(10),
  city: z.string().min(1),
  serviceId: z.number().int().positive(),
  description: z.string().min(1),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = schema.parse(body)

    // Check duplicate: same phone + same service
    const existing = await prisma.lead.findUnique({
      where: {
        phone_serviceId: {
          phone: data.phone,
          serviceId: data.serviceId,
        },
      },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'You have already submitted a lead for this service.' },
        { status: 409 }
      )
    }

    // Create lead
    const lead = await prisma.lead.create({
      data: {
        name: data.name,
        phone: data.phone,
        city: data.city,
        serviceId: data.serviceId,
        description: data.description,
      },
    })

    // Assign providers
    await assignProviders(lead.id, lead.serviceId)

    return NextResponse.json({ success: true, leadId: lead.id }, { status: 201 })
  } catch (err: unknown) {
    if (
      err &&
      typeof err === 'object' &&
      'code' in err &&
      (err as { code: string }).code === 'P2002'
    ) {
      return NextResponse.json(
        { error: 'You have already submitted a lead for this service.' },
        { status: 409 }
      )
    }
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET() {
  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      service: true,
      assignments: {
        include: { provider: true },
      },
    },
  })
  return NextResponse.json(leads)
}