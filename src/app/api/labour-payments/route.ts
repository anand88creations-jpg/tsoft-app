import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const month = parseInt(searchParams.get('month') || '1')
    const year = parseInt(searchParams.get('year') || '2026')
    
    const payments = await prisma.labourPayment.findMany({
      where: { month, year },
      include: { labour: true },
      orderBy: { labour: { idNo: 'asc' } }
    })
    return NextResponse.json(payments)
  } catch (error) {
    console.error('Failed to fetch payments:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { month, year, labourId } = body

    // Get labour details
    const labour = await prisma.labour.findUnique({ where: { id: labourId } })
    if (!labour) return NextResponse.json({ error: 'Labour not found' }, { status: 404 })

    // Count attendance for month
    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0)
    const attendance = await prisma.labourAttendance.findMany({
      where: { labourId, date: { gte: startDate, lte: endDate }, present: true }
    })

    const daysWorked = attendance.length
    const overtime = attendance.reduce((s, a) => s + Number(a.overtime), 0)
    const dailyWage = Number(labour.dailyWage)
    const grossAmt = daysWorked * dailyWage + overtime * (dailyWage / 8) * 1.5 // OT at 1.5x
    const advance = body.advance || 0
    const netAmt = grossAmt - advance

    const payment = await prisma.labourPayment.upsert({
      where: { labourId_month_year: { labourId, month, year } },
      update: { daysWorked, overtime, grossAmt, advance, netAmt },
      create: {
        date: new Date(),
        month, year, labourId,
        daysWorked, overtime, grossAmt, advance, netAmt
      }
    })
    return NextResponse.json(payment)
  } catch (error) {
    console.error('Failed to generate payment:', error)
    return NextResponse.json({ error: 'Failed to generate' }, { status: 500 })
  }
}
