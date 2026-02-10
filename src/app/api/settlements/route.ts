import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const month = parseInt(searchParams.get('month') || '1')
    const year = parseInt(searchParams.get('year') || '2026')
    const supplierId = searchParams.get('supplierId')
    const routeId = searchParams.get('routeId')

    // Build where clause with route filter
    const where: Record<string, unknown> = { month, year }
    if (supplierId) where.supplierId = supplierId
    if (routeId) where.supplier = { routeId }

    const settlements = await prisma.settlement.findMany({
      where,
      include: { supplier: { include: { route: true } } },
      orderBy: { supplier: { idNo: 'asc' } }
    })
    return NextResponse.json(settlements)
  } catch (error) {
    console.error('Failed to fetch settlements:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { month, year, supplierId } = body

    // Get rate for month
    const rate = await prisma.purchaseRate.findFirst({ where: { month, year } })
    if (!rate) return NextResponse.json({ error: 'No rate set for this month' }, { status: 400 })

    // Get collections
    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0)
    const collections = await prisma.collection.findMany({
      where: { supplierId, date: { gte: startDate, lte: endDate } }
    })

    const qtyA = collections.reduce((s, c) => s + Number(c.qtyA), 0)
    const qtyB = collections.reduce((s, c) => s + Number(c.qtyB), 0)
    const qtyC = collections.reduce((s, c) => s + Number(c.qtyC), 0)

    const sRateA = Number(rate.sRateA), sRateB = Number(rate.sRateB), sRateC = Number(rate.sRateC)
    const amountA = qtyA * sRateA, amountB = qtyB * sRateB, amountC = qtyC * sRateC
    const totalAmount = amountA + amountB + amountC

    // Get advances
    const advances = await prisma.advance.findMany({ where: { supplierId, month, year } })
    const totalAdvance = advances.reduce((s, a) => s + Number(a.amount), 0)

    const arrears = totalAmount - totalAdvance

    // Upsert settlement
    const settlement = await prisma.settlement.upsert({
      where: { supplierId_month_year: { supplierId, month, year } },
      update: {
        rateA: sRateA, rateB: sRateB, rateC: sRateC,
        totalQtyA: qtyA, totalQtyB: qtyB, totalQtyC: qtyC,
        amountA, amountB, amountC, totalAmount, totalAdvance, arrears,
        generated: true
      },
      create: {
        supplierId, month, year,
        rateA: sRateA, rateB: sRateB, rateC: sRateC,
        totalQtyA: qtyA, totalQtyB: qtyB, totalQtyC: qtyC,
        amountA, amountB, amountC, totalAmount, totalAdvance, arrears,
        generated: true
      }
    })
    return NextResponse.json(settlement)
  } catch (error) {
    console.error('Failed to generate settlement:', error)
    return NextResponse.json({ error: 'Failed to generate' }, { status: 500 })
  }
}
