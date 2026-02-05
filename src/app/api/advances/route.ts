import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const supplierId = searchParams.get('supplierId')
    const month = searchParams.get('month')
    const year = searchParams.get('year')
    
    const where: { supplierId?: string; month?: number; year?: number } = {}
    if (supplierId) where.supplierId = supplierId
    if (month) where.month = parseInt(month)
    if (year) where.year = parseInt(year)
    
    const advances = await prisma.advance.findMany({
      where,
      include: { supplier: true },
      orderBy: [{ date: 'desc' }]
    })
    return NextResponse.json(advances)
  } catch (error) {
    console.error('Failed to fetch advances:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const date = new Date(body.date)
    const advance = await prisma.advance.create({
      data: {
        date,
        amount: body.amount,
        type: body.type || 'WEEKLY',
        month: date.getMonth() + 1,
        year: date.getFullYear(),
        remark: body.remark || null,
        supplierId: body.supplierId,
      }
    })
    return NextResponse.json(advance)
  } catch (error) {
    console.error('Failed to create advance:', error)
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 })
  }
}
