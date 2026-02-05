import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const rates = await prisma.purchaseRate.findMany({
      orderBy: [{ year: 'desc' }, { month: 'asc' }]
    })
    return NextResponse.json(rates)
  } catch (error) {
    console.error('Failed to fetch rates:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    // Upsert: update if exists, create if not
    const rate = await prisma.purchaseRate.upsert({
      where: {
        month_year: { month: body.month, year: body.year }
      },
      update: {
        fRateA: body.fRateA,
        fRateB: body.fRateB,
        fRateC: body.fRateC,
        aRateA: body.aRateA || 0,
        aRateB: body.aRateB || 0,
        aRateC: body.aRateC || 0,
        sRateA: body.sRateA,
        sRateB: body.sRateB,
        sRateC: body.sRateC,
      },
      create: {
        month: body.month,
        year: body.year,
        fRateA: body.fRateA,
        fRateB: body.fRateB,
        fRateC: body.fRateC,
        aRateA: body.aRateA || 0,
        aRateB: body.aRateB || 0,
        aRateC: body.aRateC || 0,
        sRateA: body.sRateA,
        sRateB: body.sRateB,
        sRateC: body.sRateC,
      }
    })
    return NextResponse.json(rate)
  } catch (error) {
    console.error('Failed to save rate:', error)
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 })
  }
}
