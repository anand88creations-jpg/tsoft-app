import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const month = parseInt(searchParams.get('month') || '1')
    const year = parseInt(searchParams.get('year') || '2026')
    const routeId = searchParams.get('routeId')

    // Get all active suppliers for route
    const suppliers = await prisma.supplier.findMany({
      where: {
        active: true,
        frozen: false,
        ...(routeId ? { routeId } : {})
      },
      include: { route: true },
      orderBy: { idNo: 'asc' }
    })

    // Get purchase rate for month
    const rate = await prisma.purchaseRate.findFirst({
      where: { month, year }
    })

    // Calculate summary for each supplier
    const summary = await Promise.all(suppliers.map(async (supplier) => {
      // Opening balance from supplier record or previous arrears
      const openingBal = Number(supplier.openingBal)

      // Get collections for month
      const startDate = new Date(year, month - 1, 1)
      const endDate = new Date(year, month, 0)
      
      const collections = await prisma.collection.findMany({
        where: {
          supplierId: supplier.id,
          date: { gte: startDate, lte: endDate }
        }
      })

      const qtyA = collections.reduce((s, c) => s + Number(c.qtyA), 0)
      const qtyB = collections.reduce((s, c) => s + Number(c.qtyB), 0)
      const qtyC = collections.reduce((s, c) => s + Number(c.qtyC), 0)
      const totalQty = qtyA + qtyB + qtyC

      // Calculate amount based on supplier rates
      const sRateA = rate ? Number(rate.sRateA) : 0
      const sRateB = rate ? Number(rate.sRateB) : 0
      const sRateC = rate ? Number(rate.sRateC) : 0
      const amount = qtyA * sRateA + qtyB * sRateB + qtyC * sRateC

      // Get advances for month
      const advances = await prisma.advance.findMany({
        where: { supplierId: supplier.id, month, year }
      })
      const totalAdvance = advances.reduce((s, a) => s + Number(a.amount), 0)

      // Calculate balance
      const total = openingBal + amount
      const balance = total - totalAdvance

      return {
        supplierId: supplier.id,
        idNo: supplier.idNo,
        name: supplier.name,
        route: supplier.route.code,
        openingBal,
        qtyA,
        qtyB,
        qtyC,
        totalQty,
        amount,
        total,
        advance: totalAdvance,
        balance,
      }
    }))

    // Filter out suppliers with no activity
    const active = summary.filter(s => s.totalQty > 0 || s.advance > 0 || s.openingBal !== 0)

    return NextResponse.json({
      month,
      year,
      rates: rate ? { sRateA: rate.sRateA, sRateB: rate.sRateB, sRateC: rate.sRateC } : null,
      suppliers: active
    })
  } catch (error) {
    console.error('Failed to fetch arrears summary:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}
