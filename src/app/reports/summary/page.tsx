'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

const MONTHS = ['April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'January', 'February', 'March']

interface MonthlySummary {
  month: string
  collection: number
  sales: number
  advances: number
  arrears: number
}

export default function SummaryReportPage() {
  const currentFY = new Date().getMonth() >= 3 ? new Date().getFullYear() : new Date().getFullYear() - 1
  const [year, setYear] = useState(currentFY)
  const [summary, setSummary] = useState<MonthlySummary[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => { fetchSummary() }, [year])

  const fetchSummary = async () => {
    setLoading(true)
    const data: MonthlySummary[] = []
    
    for (let i = 0; i < 12; i++) {
      const monthIdx = i < 9 ? i + 4 : i - 8
      const actualYear = i < 9 ? year : year + 1
      
      // Fetch collections for month
      const startDate = new Date(actualYear, monthIdx - 1, 1)
      const endDate = new Date(actualYear, monthIdx, 0)
      
      const collRes = await fetch('/api/collections')
      const collections = await collRes.json()
      const monthColl = collections.filter((c: { date: string }) => {
        const d = new Date(c.date)
        return d >= startDate && d <= endDate
      })
      const totalQty = monthColl.reduce((s: number, c: { qtyA: number; qtyB: number; qtyC: number }) => 
        s + Number(c.qtyA) + Number(c.qtyB) + Number(c.qtyC), 0)

      // Fetch sales for month
      const salesRes = await fetch('/api/factory-sales')
      const sales = await salesRes.json()
      const monthSales = sales.filter((s: { date: string }) => {
        const d = new Date(s.date)
        return d >= startDate && d <= endDate
      })
      const totalSales = monthSales.reduce((s: number, c: { qtyA: number; qtyB: number; qtyC: number }) => 
        s + Number(c.qtyA) + Number(c.qtyB) + Number(c.qtyC), 0)

      // Fetch advances for month
      const advRes = await fetch(`/api/advances?month=${monthIdx}&year=${actualYear}`)
      const advances = await advRes.json()
      const totalAdv = advances.reduce((s: number, a: { amount: number }) => s + Number(a.amount), 0)

      // Fetch settlements for month
      const settRes = await fetch(`/api/settlements?month=${monthIdx}&year=${actualYear}`)
      const settlements = await settRes.json()
      const totalArr = settlements.reduce((s: number, st: { arrears: number }) => s + Number(st.arrears), 0)

      data.push({
        month: MONTHS[i],
        collection: totalQty,
        sales: totalSales,
        advances: totalAdv,
        arrears: totalArr
      })
    }
    
    setSummary(data)
    setLoading(false)
  }

  const totals = summary.reduce((t, s) => ({
    collection: t.collection + s.collection,
    sales: t.sales + s.sales,
    advances: t.advances + s.advances,
    arrears: t.arrears + s.arrears,
  }), { collection: 0, sales: 0, advances: 0, arrears: 0 })

  return (
    <DashboardLayout>
      <div className="max-w-4xl">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">📊 Yearly Summary</h1>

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

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-blue-100">
              <tr>
                <th className="px-4 py-2 text-left">Month</th>
                <th className="px-4 py-2 text-right">Collection (kg)</th>
                <th className="px-4 py-2 text-right">Sales (kg)</th>
                <th className="px-4 py-2 text-right">Advances (₹)</th>
                <th className="px-4 py-2 text-right">Arrears (₹)</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">Loading... (this may take a moment)</td></tr>
              ) : summary.map((s, i) => (
                <tr key={i} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2 font-medium">{s.month}</td>
                  <td className="px-4 py-2 text-right">{s.collection.toFixed(1)}</td>
                  <td className="px-4 py-2 text-right">{s.sales.toFixed(1)}</td>
                  <td className="px-4 py-2 text-right text-orange-600">{s.advances > 0 ? `₹${s.advances.toLocaleString()}` : '-'}</td>
                  <td className={`px-4 py-2 text-right ${s.arrears > 0 ? 'text-green-600' : s.arrears < 0 ? 'text-red-600' : ''}`}>
                    {s.arrears !== 0 ? `₹${s.arrears.toLocaleString()}` : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
            {summary.length > 0 && (
              <tfoot className="bg-blue-50 font-semibold">
                <tr>
                  <td className="px-4 py-2">TOTAL</td>
                  <td className="px-4 py-2 text-right">{totals.collection.toFixed(1)} kg</td>
                  <td className="px-4 py-2 text-right">{totals.sales.toFixed(1)} kg</td>
                  <td className="px-4 py-2 text-right text-orange-600">₹{totals.advances.toLocaleString()}</td>
                  <td className={`px-4 py-2 text-right ${totals.arrears > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ₹{totals.arrears.toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </DashboardLayout>
  )
}
