import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    // Get all month locks from settings
    const settings = await prisma.setting.findMany({
      where: { key: { startsWith: 'month_lock_' } }
    })

    const locks = settings.map(s => {
      const [, , month, year] = s.key.split('_')
      const value = JSON.parse(s.value)
      return {
        id: s.id,
        month: parseInt(month),
        year: parseInt(year),
        locked: value.locked,
        lockedAt: value.lockedAt,
        lockedBy: value.lockedBy
      }
    }).sort((a, b) => (b.year * 12 + b.month) - (a.year * 12 + a.month))

    return NextResponse.json(locks)
  } catch (error) {
    console.error('Failed to fetch locks:', error)
    return NextResponse.json([])
  }
}

export async function POST(req: NextRequest) {
  try {
    const { month, year, action } = await req.json()

    if (!month || !year || !action) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 })
    }

    const key = `month_lock_${month}_${year}`

    if (action === 'lock') {
      // Calculate settlements for all suppliers
      const suppliers = await prisma.supplier.findMany({
        where: { active: true }
      })

      // Get purchase rates for the month
      const rates = await prisma.purchaseRate.findFirst({
        where: { month, year }
      })

      if (!rates) {
        return NextResponse.json({ 
          error: 'Purchase rates not set for this month. Please set rates first.' 
        }, { status: 400 })
      }

      // Generate settlements for each supplier
      for (const supplier of suppliers) {
        const startDate = new Date(year, month - 1, 1)
        const endDate = new Date(year, month, 1)

        // Get collections for the month
        const collections = await prisma.collection.findMany({
          where: {
            supplierId: supplier.id,
            date: { gte: startDate, lt: endDate }
          }
        })

        const totalQtyA = collections.reduce((s, c) => s + Number(c.qtyA), 0)
        const totalQtyB = collections.reduce((s, c) => s + Number(c.qtyB), 0)
        const totalQtyC = collections.reduce((s, c) => s + Number(c.qtyC), 0)

        // Get advances for the month
        const advances = await prisma.advance.findMany({
          where: {
            supplierId: supplier.id,
            month,
            year
          }
        })
        const totalAdvance = advances.reduce((s, a) => s + Number(a.amount), 0)

        // Get additional rate if any
        const additionalRate = await prisma.additionalRate.findFirst({
          where: { supplierId: supplier.id, month, year }
        })

        const rateA = Number(rates.fRateA) + (additionalRate ? Number(additionalRate.rateA) : 0)
        const rateB = Number(rates.fRateB) + (additionalRate ? Number(additionalRate.rateB) : 0)
        const rateC = Number(rates.fRateC) + (additionalRate ? Number(additionalRate.rateC) : 0)

        const amountA = totalQtyA * rateA
        const amountB = totalQtyB * rateB
        const amountC = totalQtyC * rateC
        const totalAmount = amountA + amountB + amountC

        // Get previous arrears
        const prevArrear = await prisma.arrear.findFirst({
          where: {
            supplierId: supplier.id,
            OR: [
              { year: year, month: { lt: month } },
              { year: { lt: year } }
            ]
          },
          orderBy: [{ year: 'desc' }, { month: 'desc' }]
        })
        const arrears = prevArrear ? Number(prevArrear.closingBal) : 0

        // Upsert settlement
        await prisma.settlement.upsert({
          where: {
            supplierId_month_year: { supplierId: supplier.id, month, year }
          },
          create: {
            supplierId: supplier.id,
            month,
            year,
            rateA,
            rateB,
            rateC,
            totalQtyA,
            totalQtyB,
            totalQtyC,
            amountA,
            amountB,
            amountC,
            totalAmount,
            totalAdvance,
            arrears,
            generated: true
          },
          update: {
            rateA,
            rateB,
            rateC,
            totalQtyA,
            totalQtyB,
            totalQtyC,
            amountA,
            amountB,
            amountC,
            totalAmount,
            totalAdvance,
            arrears,
            generated: true
          }
        })

        // Update/create arrear record
        const closingBal = arrears + totalAmount - totalAdvance
        await prisma.arrear.upsert({
          where: {
            supplierId_month_year: { supplierId: supplier.id, month, year }
          },
          create: {
            supplierId: supplier.id,
            month,
            year,
            openingBal: arrears,
            totalQty: totalQtyA + totalQtyB + totalQtyC,
            totalAmount,
            totalAdvance,
            balanceAmt: totalAmount - totalAdvance,
            closingBal
          },
          update: {
            openingBal: arrears,
            totalQty: totalQtyA + totalQtyB + totalQtyC,
            totalAmount,
            totalAdvance,
            balanceAmt: totalAmount - totalAdvance,
            closingBal
          }
        })
      }

      // Save lock status
      await prisma.setting.upsert({
        where: { key },
        create: {
          key,
          value: JSON.stringify({
            locked: true,
            lockedAt: new Date().toISOString(),
            lockedBy: 'admin'
          })
        },
        update: {
          value: JSON.stringify({
            locked: true,
            lockedAt: new Date().toISOString(),
            lockedBy: 'admin'
          })
        }
      })

      return NextResponse.json({ success: true })
    }

    if (action === 'unlock') {
      await prisma.setting.upsert({
        where: { key },
        create: {
          key,
          value: JSON.stringify({ locked: false, lockedAt: null, lockedBy: null })
        },
        update: {
          value: JSON.stringify({ locked: false, lockedAt: null, lockedBy: null })
        }
      })

      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Failed to process lock:', error)
    return NextResponse.json({ error: 'Operation failed' }, { status: 500 })
  }
}
