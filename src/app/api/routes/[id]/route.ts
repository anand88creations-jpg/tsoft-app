import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const route = await prisma.route.update({
      where: { id },
      data: {
        code: body.code,
        name: body.name,
      }
    })
    return NextResponse.json(route)
  } catch (error) {
    console.error('Failed to update route:', error)
    return NextResponse.json({ error: 'Failed to update route' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await prisma.route.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete route:', error)
    return NextResponse.json({ error: 'Failed to delete route' }, { status: 500 })
  }
}
