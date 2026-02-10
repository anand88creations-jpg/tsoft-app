import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const viewMode = searchParams.get('viewMode') || 'month'
    const month = parseInt(searchParams.get('month') || '1')
    const year = parseInt(searchParams.get('year') || '2026')

    const data: Array<{
      date: string
      supplierCollection: number
      factorySale: number
      difference: number
      cumulative: number
    }> = []

    if (viewMode === 'date') {
      // Day-wise for selected month
      const startDate = new Date(year, month - 1, 1)
      const endDate = new Date(year, month, 0)
      const days = endDate.getDate()

      let cumulative = 0

      for (let day = 1; day <= days; day++) {
        const dayStart = new Date(year, month - 1, day)
        const dayEnd = new Date(year, month - 1, day + 1)

        const collections = await prisma.collection.findMany({
          where: { date: { gte: dayStart, lt: dayEnd } }
        })
        const supplierQty = collections.reduce((s, c) => 
          s + Number(c.qtyA) + Number(c.qtyB) + Number(c.qtyC), 0)

        const sales = await prisma.factorySale.findMany({
          where: { date: { gte: dayStart, lt: dayEnd } }
        })
        const factoryQty = sales.reduce((s, f) => 
          s + Number(f.qtyA) + Number(f.qtyB) + Number(f.qtyC), 0)

        const difference = supplierQty - factoryQty
        cumulative += difference

        if (supplierQty > 0 || factoryQty > 0) {
          data.push({
            date: dayStart.toLocaleDateString('en-IN'),
            supplierCollection: supplierQty,
            factorySale: factoryQty,
            difference,
            cumulative
          })
        }
      }
    } else if (viewMode === 'month') {
      // Month-wise for selected year
      let cumulative = 0

      for (let m = 1; m <= 12; m++) {
        const startDate = new Date(year, m - 1, 1)
        const endDate = new Date(year, m, 1)

        const collections = await prisma.collection.findMany({
          where: { date: { gte: startDate, lt: endDate } }
        })
        const supplierQty = collections.reduce((s, c) => 
          s + Number(c.qtyA) + Number(c.qtyB) + Number(c.qtyC), 0)

        const sales = await prisma.factorySale.findMany({
          where: { date: { gte: startDate, lt: endDate } }
        })
        const factoryQty = sales.reduce((s, f) => 
          s + Number(f.qtyA) + Number(f.qtyB) + Number(f.qtyC), 0)

        const difference = supplierQty - factoryQty
        cumulative += difference

        if (supplierQty > 0 || factoryQty > 0) {
          data.push({
            date: new Date(year, m - 1).toLocaleString('default', { month: 'long' }),
            supplierCollection: supplierQty,
            factorySale: factoryQty,
            difference,
            cumulative
          })
        }
      }
    } else {
      // Year-wise
      let cumulative = 0

      for (let y = 2024; y <= 2027; y++) {
        const startDate = new Date(y, 0, 1)
        const endDate = new Date(y + 1, 0, 1)

        const collections = await prisma.collection.findMany({
          where: { date: { gte: startDate, lt: endDate } }
        })
        const supplierQty = collections.reduce((s, c) => 
          s + Number(c.qtyA) + Number(c.qtyB) + Number(c.qtyC), 0)

        const sales = await prisma.factorySale.findMany({
          where: { date: { gte: startDate, lt: endDate } }
        })
        const factoryQty = sales.reduce((s, f) => 
          s + Number(f.qtyA) + Number(f.qtyB) + Number(f.qtyC), 0)

        const difference = supplierQty - factoryQty
        cumulative += difference

        if (supplierQty > 0 || factoryQty > 0) {
          data.push({
            date: y.toString(),
            supplierCollection: supplierQty,
            factorySale: factoryQty,
            difference,
            cumulative
          })
        }
      }
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('Failed to fetch excess/shortage:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}
