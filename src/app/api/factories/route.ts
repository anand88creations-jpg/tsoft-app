import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const factories = await prisma.factory.findMany({
      where: { active: true },
      orderBy: { name: 'asc' }
    })
    return NextResponse.json(factories)
  } catch (error) {
    console.error('Failed to fetch factories:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const factory = await prisma.factory.create({
      data: {
        name: body.name,
        phone1: body.phone1 || null,
        phone2: body.phone2 || null,
      }
    })
    return NextResponse.json(factory)
  } catch (error) {
    console.error('Failed to create factory:', error)
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 })
  }
}
