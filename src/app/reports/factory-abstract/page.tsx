'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface Factory { id: string; name: string }
interface FactoryAbstract {
  name: string
  months: { month: string; qty: number; amount: number }[]
  totalQty: number
  totalAmount: number
}

const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar']

export default function FactoryAbstractPage() {
  const currentFY = new Date().getMonth() >= 3 ? new Date().getFullYear() : new Date().getFullYear() - 1
  const [year, setYear] = useState(currentFY)
  const [factories, setFactories] = useState<Factory[]>([])
  const [data, setData] = useState<FactoryAbstract[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => { fetchFactories() }, [])
  useEffect(() => { if (factories.length) fetchData() }, [year, factories])

  const fetchFactories = async () => {
    const res = await fetch('/api/factories')
    setFactories(await res.json())
  }

  const fetchData = async () => {
    setLoading(true)
    const salesRes = await fetch('/api/factory-sales')
    const sales = await salesRes.json()

    const result: FactoryAbstract[] = factories.map(f => {
      const months = MONTHS.map((m, i) => {
        const monthIdx = i < 9 ? i + 4 : i - 8
        const actualYear = i < 9 ? year : year + 1
        const startDate = new Date(actualYear, monthIdx - 1, 1)
        const endDate = new Date(actualYear, monthIdx, 0)

        const monthSales = sales.filter((s: { factoryId: string; date: string }) => {
          const d = new Date(s.date)
          return s.factoryId === f.id && d >= startDate && d <= endDate
        })

        const qty = monthSales.reduce((s: number, c: { qtyA: number; qtyB: number; qtyC: number }) => 
          s + Number(c.qtyA) + Number(c.qtyB) + Number(c.qtyC), 0)

        return { month: m, qty, amount: 0 }
      })

      return {
        name: f.name,
        months,
        totalQty: months.reduce((s, m) => s + m.qty, 0),
        totalAmount: 0
      }
    }).filter(f => f.totalQty > 0)

    setData(result)
    setLoading(false)
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">📊 Factory Abstract</h1>

        <div className="flex gap-4 mb-4 items-end">
          <div>
            <label className="block text-sm font-medium mb-1">Financial Year</label>
            <select value={year} onChange={(e) => setYear(parseInt(e.target.value))} className="border rounded px-3 py-2 bg-teal-600 text-white">
              <option value={2024}>2024-25</option>
              <option value={2025}>2025-26</option>
              <option value={2026}>2026-27</option>
            </select>
          </div>
          <button onClick={() => window.print()} className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">🖨️ Print</button>
        </div>

        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-blue-100">
              <tr>
                <th className="px-2 py-2 text-left font-semibold sticky left-0 bg-blue-100">Factory</th>
                {MONTHS.map(m => (
                  <th key={m} className="px-2 py-2 text-right font-semibold">{m}</th>
                ))}
                <th className="px-2 py-2 text-right font-semibold bg-blue-200">Total</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={14} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : data.length === 0 ? (
                <tr><td colSpan={14} className="px-4 py-8 text-center text-gray-500">No sales data for this year.</td></tr>
              ) : data.map((f, i) => (
                <tr key={i} className="border-t hover:bg-gray-50">
                  <td className="px-2 py-2 font-medium sticky left-0 bg-white">{f.name}</td>
                  {f.months.map((m, j) => (
                    <td key={j} className="px-2 py-2 text-right">{m.qty > 0 ? m.qty.toFixed(0) : '-'}</td>
                  ))}
                  <td className="px-2 py-2 text-right font-bold bg-blue-50">{f.totalQty.toFixed(0)}</td>
                </tr>
              ))}
            </tbody>
            {data.length > 0 && (
              <tfoot className="bg-green-50 font-semibold">
                <tr>
                  <td className="px-2 py-2 sticky left-0 bg-green-50">TOTAL</td>
                  {MONTHS.map((m, i) => {
                    const monthTotal = data.reduce((s, f) => s + f.months[i].qty, 0)
                    return <td key={i} className="px-2 py-2 text-right">{monthTotal > 0 ? monthTotal.toFixed(0) : '-'}</td>
                  })}
                  <td className="px-2 py-2 text-right bg-green-100">{data.reduce((s, f) => s + f.totalQty, 0).toFixed(0)} kg</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </DashboardLayout>
  )
}
