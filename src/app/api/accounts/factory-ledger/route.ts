import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const factoryId = searchParams.get('factoryId')
    const month = parseInt(searchParams.get('month') || '0')
    const year = parseInt(searchParams.get('year') || '0')
    const viewMode = searchParams.get('viewMode') || 'month'

    if (!factoryId) {
      return NextResponse.json({ error: 'Factory ID required' }, { status: 400 })
    }

    const entries: Array<{
      date: string
      description: string
      debit: number  // What we received from factory
      credit: number // What we sold to factory
      balance: number
    }> = []

    let runningBalance = 0

    // Define date range
    let startDate: Date, endDate: Date
    if (viewMode === 'year') {
      startDate = new Date(year, 0, 1)
      endDate = new Date(year + 1, 0, 1)
    } else {
      startDate = new Date(year, month - 1, 1)
      endDate = new Date(year, month, 1)
    }

    // Get factory sales (credit - what we sold)
    const sales = await prisma.factorySale.findMany({
      where: {
        factoryId,
        date: { gte: startDate, lt: endDate }
      },
      orderBy: { date: 'asc' }
    })

    // Get factory rate for the month to calculate amounts
    const rate = await prisma.factoryMonthlyRate.findFirst({
      where: { factoryId, month, year }
    })
    const rateA = rate ? Number(rate.rateA) : 50
    const rateB = rate ? Number(rate.rateB) : 40
    const rateC = rate ? Number(rate.rateC) : 30

    // Build ledger entries
    for (const sale of sales) {
      const qty = Number(sale.qtyA) + Number(sale.qtyB) + Number(sale.qtyC)
      const amount = Number(sale.qtyA) * rateA + Number(sale.qtyB) * rateB + Number(sale.qtyC) * rateC
      const payment = Number(sale.payment)

      // Sale entry (credit - we sold to them)
      if (amount > 0) {
        runningBalance -= amount
        entries.push({
          date: new Date(sale.date).toLocaleDateString('en-IN'),
          description: `Sale: ${qty.toFixed(1)} kg`,
          debit: 0,
          credit: amount,
          balance: runningBalance
        })
      }

      // Payment entry (debit - they paid us)
      if (payment > 0) {
        runningBalance += payment
        entries.push({
          date: new Date(sale.date).toLocaleDateString('en-IN'),
          description: 'Payment Received',
          debit: payment,
          credit: 0,
          balance: runningBalance
        })
      }
    }

    return NextResponse.json({ entries })
  } catch (error) {
    console.error('Failed to fetch factory ledger:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}
