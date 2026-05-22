import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { eventId, type } = body

    if (!eventId || !type) {
      return NextResponse.json({ error: 'Missing eventId or type' }, { status: 400 })
    }

    // Idempotency check — if already processed, return success without doing anything
    const existing = await prisma.webhookEvent.findUnique({
      where: { eventId },
    })

    if (existing) {
      return NextResponse.json({ success: true, message: 'Already processed (idempotent)' })
    }

    if (type === 'quota_reset') {
      // Reset all provider quotas
      await prisma.provider.updateMany({
        data: { monthlyQuota: 10, leadsReceived: 0 },
      })

      // Reset allocation state timestamps
      await prisma.allocationState.updateMany({
        data: { lastAssigned: new Date(0) },
      })
    }

    // Record the event so it won't be processed again
    await prisma.webhookEvent.create({
      data: { eventId, type },
    })

    return NextResponse.json({ success: true, message: 'Webhook processed' })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}