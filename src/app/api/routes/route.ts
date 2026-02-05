import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const routes = await prisma.route.findMany({
      include: {
        _count: {
          select: { suppliers: true }
        }
      },
      orderBy: { code: 'asc' }
    })
    return NextResponse.json(routes)
  } catch (error) {
    console.error('Failed to fetch routes:', error)
    return NextResponse.json({ error: 'Failed to fetch routes' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const route = await prisma.route.create({
      data: {
        code: body.code,
        name: body.name,
      }
    })
    return NextResponse.json(route)
  } catch (error) {
    console.error('Failed to create route:', error)
    return NextResponse.json({ error: 'Failed to create route' }, { status: 500 })
  }
}
