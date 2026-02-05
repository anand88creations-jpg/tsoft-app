import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const factory = await prisma.factory.update({
      where: { id },
      data: body
    })
    return NextResponse.json(factory)
  } catch (error) {
    console.error('Failed to update factory:', error)
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await prisma.factory.update({
      where: { id },
      data: { active: false }
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete factory:', error)
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 })
  }
}
