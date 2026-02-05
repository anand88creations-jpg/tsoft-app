import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    
    const updateData: Record<string, unknown> = {}
    
    if (body.name !== undefined) updateData.name = body.name
    if (body.place !== undefined) updateData.place = body.place || null
    if (body.phoneNo !== undefined) updateData.phoneNo = body.phoneNo || null
    if (body.category !== undefined) updateData.category = body.category
    if (body.bankName !== undefined) updateData.bankName = body.bankName || null
    if (body.bankAccNo !== undefined) updateData.bankAccNo = body.bankAccNo || null
    if (body.ifscCode !== undefined) updateData.ifscCode = body.ifscCode || null
    if (body.branchName !== undefined) updateData.branchName = body.branchName || null
    if (body.openingBal !== undefined) updateData.openingBal = body.openingBal
    if (body.routeId !== undefined) updateData.routeId = body.routeId
    if (body.frozen !== undefined) updateData.frozen = body.frozen
    if (body.active !== undefined) updateData.active = body.active
    
    const supplier = await prisma.supplier.update({
      where: { id },
      data: updateData
    })
    return NextResponse.json(supplier)
  } catch (error) {
    console.error('Failed to update supplier:', error)
    return NextResponse.json({ error: 'Failed to update supplier' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await prisma.supplier.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete supplier:', error)
    return NextResponse.json({ error: 'Failed to delete supplier' }, { status: 500 })
  }
}
