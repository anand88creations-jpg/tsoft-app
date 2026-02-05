import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Today's collections
    const todayCollections = await prisma.collection.findMany({
      where: { date: { gte: today, lt: tomorrow } }
    })
    const todayQty = todayCollections.reduce((s, c) => s + Number(c.qtyA) + Number(c.qtyB) + Number(c.qtyC), 0)
    const todaySuppliers = new Set(todayCollections.map(c => c.supplierId)).size

    // Today's advances
    const todayAdvances = await prisma.advance.findMany({
      where: { date: { gte: today, lt: tomorrow } }
    })
    const todayAdvanceAmt = todayAdvances.reduce((s, a) => s + Number(a.amount), 0)

    // Today's sales
    const todaySales = await prisma.factorySale.findMany({
      where: { date: { gte: today, lt: tomorrow } }
    })
    const todaySalesQty = todaySales.reduce((s, c) => s + Number(c.qtyA) + Number(c.qtyB) + Number(c.qtyC), 0)

    // Total counts
    const totalSuppliers = await prisma.supplier.count({ where: { active: true, frozen: false } })
    const totalFactories = await prisma.factory.count({ where: { active: true } })
    const totalLabours = await prisma.labour.count({ where: { active: true } })

    return NextResponse.json({
      today: {
        collection: todayQty,
        suppliers: todaySuppliers,
        advances: todayAdvanceAmt,
        sales: todaySalesQty
      },
      totals: {
        suppliers: totalSuppliers,
        factories: totalFactories,
        labours: totalLabours
      }
    })
  } catch (error) {
    console.error('Failed to fetch dashboard:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}
