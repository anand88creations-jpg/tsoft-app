import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')
    const labourId = searchParams.get('labourId')
    
    const where: { date?: Date; labourId?: string } = {}
    if (date) where.date = new Date(date)
    if (labourId) where.labourId = labourId
    
    const attendance = await prisma.labourAttendance.findMany({
      where,
      include: { labour: true },
      orderBy: [{ date: 'desc' }, { labour: { idNo: 'asc' } }]
    })
    return NextResponse.json(attendance)
  } catch (error) {
    console.error('Failed to fetch attendance:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const attendance = await prisma.labourAttendance.upsert({
      where: { labourId_date: { labourId: body.labourId, date: new Date(body.date) } },
      update: { present: body.present, overtime: body.overtime || 0 },
      create: {
        date: new Date(body.date),
        labourId: body.labourId,
        present: body.present,
        overtime: body.overtime || 0,
      }
    })
    return NextResponse.json(attendance)
  } catch (error) {
    console.error('Failed to save attendance:', error)
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 })
  }
}
