'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface FactorySale {
  id: string
  date: string
  qtyA: number; qtyB: number; qtyC: number
  advance: number
  factory: { name: string }
}

export default function SalesReportPage() {
  const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0])
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0])
  const [sales, setSales] = useState<FactorySale[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => { fetchSales() }, [startDate, endDate])

  const fetchSales = async () => {
    setLoading(true)
    const res = await fetch('/api/factory-sales')
    const data: FactorySale[] = await res.json()
    const filtered = data.filter(s => {
      const d = new Date(s.date)
      return d >= new Date(startDate) && d <= new Date(endDate)
    })
    setSales(filtered)
    setLoading(false)
  }

  const totalA = sales.reduce((s, c) => s + Number(c.qtyA), 0)
  const totalB = sales.reduce((s, c) => s + Number(c.qtyB), 0)
  const totalC = sales.reduce((s, c) => s + Number(c.qtyC), 0)
  const totalKg = totalA + totalB + totalC
  const totalAdv = sales.reduce((s, c) => s + Number(c.advance), 0)

  return (
    <DashboardLayout>
      <div className="max-w-5xl">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">📈 Sales Report</h1>

        <div className="flex gap-4 mb-4 items-end flex-wrap">
          <div>
            <label className="block text-sm font-medium mb-1">From</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">To</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="border rounded px-3 py-2" />
          </div>
          <button onClick={() => window.print()} className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">🖨️ Print</button>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-blue-100">
              <tr>
                <th className="px-3 py-2 text-left">Date</th>
                <th className="px-3 py-2 text-left">Factory</th>
                <th className="px-3 py-2 text-right">A</th>
                <th className="px-3 py-2 text-right">B</th>
                <th className="px-3 py-2 text-right">C</th>
                <th className="px-3 py-2 text-right">Total</th>
                <th className="px-3 py-2 text-right">Advance</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : sales.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No sales for this period.</td></tr>
              ) : sales.map((s) => {
                const qA = Number(s.qtyA), qB = Number(s.qtyB), qC = Number(s.qtyC)
                return (
                  <tr key={s.id} className="border-t hover:bg-gray-50">
                    <td className="px-3 py-2">{new Date(s.date).toLocaleDateString('en-IN')}</td>
                    <td className="px-3 py-2 font-medium">{s.factory.name}</td>
                    <td className="px-3 py-2 text-right">{qA.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right">{qB.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right">{qC.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right font-medium">{(qA + qB + qC).toFixed(1)}</td>
                    <td className="px-3 py-2 text-right text-green-600">{Number(s.advance) > 0 ? `₹${Number(s.advance).toLocaleString()}` : '-'}</td>
                  </tr>
                )
              })}
            </tbody>
            {sales.length > 0 && (
              <tfoot className="bg-green-50 font-semibold">
                <tr>
                  <td colSpan={2} className="px-3 py-2">TOTAL ({sales.length} sales)</td>
                  <td className="px-3 py-2 text-right">{totalA.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">{totalB.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">{totalC.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">{totalKg.toFixed(1)} kg</td>
                  <td className="px-3 py-2 text-right text-green-600">₹{totalAdv.toLocaleString()}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </DashboardLayout>
  )
}
