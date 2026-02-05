import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')
    const factoryId = searchParams.get('factoryId')
    
    const where: { date?: Date; factoryId?: string } = {}
    if (date) where.date = new Date(date)
    if (factoryId) where.factoryId = factoryId
    
    const sales = await prisma.factorySale.findMany({
      where,
      include: { factory: true },
      orderBy: [{ date: 'desc' }]
    })
    return NextResponse.json(sales)
  } catch (error) {
    console.error('Failed to fetch factory sales:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const sale = await prisma.factorySale.create({
      data: {
        date: new Date(body.date),
        factoryId: body.factoryId,
        qtyA: body.qtyA || 0,
        qtyB: body.qtyB || 0,
        qtyC: body.qtyC || 0,
        payment: body.payment || 0,
        advance: body.advance || 0,
      }
    })
    return NextResponse.json(sale)
  } catch (error) {
    console.error('Failed to create factory sale:', error)
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 })
  }
}
