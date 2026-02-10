import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const supplierId = searchParams.get('supplierId')
    const month = parseInt(searchParams.get('month') || '0')
    const year = parseInt(searchParams.get('year') || '0')
    const viewMode = searchParams.get('viewMode') || 'month'

    if (!supplierId) {
      return NextResponse.json({ error: 'Supplier ID required' }, { status: 400 })
    }

    const entries: Array<{
      date: string
      description: string
      debit: number
      credit: number
      balance: number
    }> = []

    let runningBalance = 0

    // Get supplier opening balance
    const supplier = await prisma.supplier.findUnique({
      where: { id: supplierId }
    })
    if (supplier) {
      runningBalance = Number(supplier.openingBal)
      entries.push({
        date: '-',
        description: 'Opening Balance',
        debit: 0,
        credit: 0,
        balance: runningBalance
      })
    }

    // Define date range
    let startDate: Date, endDate: Date
    if (viewMode === 'year') {
      startDate = new Date(year, 0, 1)
      endDate = new Date(year + 1, 0, 1)
    } else {
      startDate = new Date(year, month - 1, 1)
      endDate = new Date(year, month, 1)
    }

    // Get collections (credit - what supplier delivered)
    const collections = await prisma.collection.findMany({
      where: {
        supplierId,
        date: { gte: startDate, lt: endDate }
      },
      orderBy: { date: 'asc' }
    })

    // Get advances (debit - what we paid)
    const advances = await prisma.advance.findMany({
      where: {
        supplierId,
        date: { gte: startDate, lt: endDate }
      },
      orderBy: { date: 'asc' }
    })

    // Get arrear payments
    const arrearPayments = await prisma.arrearPayment.findMany({
      where: {
        supplierId,
        date: { gte: startDate, lt: endDate }
      },
      orderBy: { date: 'asc' }
    })

    // Combine and sort all entries
    const allEntries = [
      ...collections.map(c => ({
        date: c.date,
        type: 'collection',
        description: `Collection: ${Number(c.qtyA) + Number(c.qtyB) + Number(c.qtyC)} kg`,
        amount: Number(c.receipt) - Number(c.payment), // Net credit
        isCredit: true
      })),
      ...advances.map(a => ({
        date: a.date,
        type: 'advance',
        description: `Advance (${a.type})${a.remark ? ': ' + a.remark : ''}`,
        amount: Number(a.amount),
        isCredit: false
      })),
      ...arrearPayments.map(p => ({
        date: p.date,
        type: 'arrear_payment',
        description: `Arrears Payment (${p.month}/${p.year})`,
        amount: Number(p.paid),
        isCredit: false
      }))
    ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    // Build ledger entries with running balance
    for (const entry of allEntries) {
      if (entry.isCredit) {
        runningBalance += entry.amount
        entries.push({
          date: new Date(entry.date).toLocaleDateString('en-IN'),
          description: entry.description,
          debit: 0,
          credit: entry.amount,
          balance: runningBalance
        })
      } else {
        runningBalance -= entry.amount
        entries.push({
          date: new Date(entry.date).toLocaleDateString('en-IN'),
          description: entry.description,
          debit: entry.amount,
          credit: 0,
          balance: runningBalance
        })
      }
    }

    return NextResponse.json({ entries })
  } catch (error) {
    console.error('Failed to fetch supplier ledger:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}
