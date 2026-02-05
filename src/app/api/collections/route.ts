import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')
    const routeId = searchParams.get('routeId')
    
    const where: { date?: Date; supplier?: { routeId: string } } = {}
    if (date) where.date = new Date(date)
    if (routeId) where.supplier = { routeId }
    
    const collections = await prisma.collection.findMany({
      where,
      include: { supplier: { include: { route: true } } },
      take: 500,
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }]
    })
    return NextResponse.json(collections)
  } catch (error) {
    console.error('Failed to fetch collections:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const collection = await prisma.collection.create({
      data: {
        date: new Date(body.date),
        supplierId: body.supplierId,
        qtyA: body.qtyA || 0,
        qtyB: body.qtyB || 0,
        qtyC: body.qtyC || 0,
        payment: body.payment || 0,
        receipt: body.receipt || 0,
        remark: body.remark || null,
      }
    })
    return NextResponse.json(collection)
  } catch (error) {
    console.error('Failed to create collection:', error)
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 })
  }
}
