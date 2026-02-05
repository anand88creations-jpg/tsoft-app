import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      where: { active: true },
      select: { id: true, username: true, name: true, role: true, createdAt: true },
      orderBy: { createdAt: 'asc' }
    })
    return NextResponse.json(users)
  } catch (error) {
    console.error('Failed to fetch users:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    // Simple password hash (in production use bcrypt)
    const user = await prisma.user.create({
      data: {
        username: body.username,
        password: body.password, // Should be hashed in production
        name: body.name,
        role: body.role || 'OPERATOR',
      }
    })
    return NextResponse.json({ id: user.id, username: user.username, name: user.name, role: user.role })
  } catch (error) {
    console.error('Failed to create user:', error)
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 })
  }
}
