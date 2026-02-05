import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const month = parseInt(searchParams.get('month') || '0')
    const year = parseInt(searchParams.get('year') || '0')
    
    const payments = await prisma.arrearPayment.findMany({
      where: month && year ? { month, year } : {},
      orderBy: { date: 'desc' }
    })
    
    // Get supplier details
    const supplierIds = [...new Set(payments.map(p => p.supplierId))]
    const suppliers = await prisma.supplier.findMany({
      where: { id: { in: supplierIds } }
    })
    const supplierMap = Object.fromEntries(suppliers.map(s => [s.id, s]))
    
    const result = payments.map(p => ({
      ...p,
      supplier: supplierMap[p.supplierId]
    }))
    
    return NextResponse.json(result)
  } catch (error) {
    console.error('Failed to fetch arrear payments:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const payment = await prisma.arrearPayment.create({
      data: {
        date: new Date(body.date),
        month: body.month,
        year: body.year,
        supplierId: body.supplierId,
        amount: body.amount,
        paid: body.paid,
      }
    })
    return NextResponse.json(payment)
  } catch (error) {
    console.error('Failed to create arrear payment:', error)
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 })
  }
}
