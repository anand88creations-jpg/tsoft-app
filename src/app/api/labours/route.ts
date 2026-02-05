import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const labours = await prisma.labour.findMany({
      where: { active: true },
      orderBy: { idNo: 'asc' }
    })
    return NextResponse.json(labours)
  } catch (error) {
    console.error('Failed to fetch labours:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const labour = await prisma.labour.create({
      data: {
        name: body.name,
        phone: body.phone || null,
        address: body.address || null,
        dailyWage: body.dailyWage || 0,
      }
    })
    return NextResponse.json(labour)
  } catch (error) {
    console.error('Failed to create labour:', error)
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 })
  }
}
