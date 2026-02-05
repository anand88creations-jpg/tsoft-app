import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const month = parseInt(searchParams.get('month') || '0')
    const year = parseInt(searchParams.get('year') || '0')
    
    const where = month && year ? { month, year } : {}
    const rates = await prisma.factoryMonthlyRate.findMany({
      where,
      include: { factory: true },
      orderBy: { factory: { name: 'asc' } }
    })
    return NextResponse.json(rates)
  } catch (error) {
    console.error('Failed to fetch factory rates:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const rate = await prisma.factoryMonthlyRate.upsert({
      where: { factoryId_month_year: { factoryId: body.factoryId, month: body.month, year: body.year } },
      update: { rateA: body.rateA, rateB: body.rateB, rateC: body.rateC },
      create: {
        factoryId: body.factoryId,
        month: body.month,
        year: body.year,
        rateA: body.rateA,
        rateB: body.rateB,
        rateC: body.rateC,
      }
    })
    return NextResponse.json(rate)
  } catch (error) {
    console.error('Failed to save factory rate:', error)
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 })
  }
}
