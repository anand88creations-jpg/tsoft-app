import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const routeId = searchParams.get('routeId')
    
    const suppliers = await prisma.supplier.findMany({
      where: routeId ? { routeId } : undefined,
      include: {
        route: true
      },
      orderBy: { idNo: 'asc' }
    })
    return NextResponse.json(suppliers)
  } catch (error) {
    console.error('Failed to fetch suppliers:', error)
    return NextResponse.json({ error: 'Failed to fetch suppliers' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const supplier = await prisma.supplier.create({
      data: {
        name: body.name,
        place: body.place || null,
        phoneNo: body.phoneNo || null,
        category: body.category || 'Farmer',
        bankName: body.bankName || null,
        bankAccNo: body.bankAccNo || null,
        ifscCode: body.ifscCode || null,
        branchName: body.branchName || null,
        openingBal: body.openingBal || 0,
        routeId: body.routeId,
      }
    })
    return NextResponse.json(supplier)
  } catch (error) {
    console.error('Failed to create supplier:', error)
    return NextResponse.json({ error: 'Failed to create supplier' }, { status: 500 })
  }
}
