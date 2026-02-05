'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface Factory { id: string; name: string }
interface FactorySummary {
  factoryId: string
  name: string
  qtyA: number; qtyB: number; qtyC: number
  amount: number
  advance: number
  balance: number
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export default function SalesSettlementPage() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [factories, setFactories] = useState<Factory[]>([])
  const [summary, setSummary] = useState<FactorySummary[]>([])
  const [rates, setRates] = useState<Record<string, { rateA: number; rateB: number; rateC: number }>>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => { fetchFactories() }, [])
  useEffect(() => { if (factories.length) fetchData() }, [month, year, factories])

  const fetchFactories = async () => {
    const res = await fetch('/api/factories')
    setFactories(await res.json())
  }

  const fetchData = async () => {
    setLoading(true)
    
    // Get factory rates
    const ratesRes = await fetch(`/api/factory-rates?month=${month}&year=${year}`)
    const ratesData = await ratesRes.json()
    const ratesMap: Record<string, { rateA: number; rateB: number; rateC: number }> = {}
    ratesData.forEach((r: { factoryId: string; rateA: number; rateB: number; rateC: number }) => {
      ratesMap[r.factoryId] = { rateA: Number(r.rateA), rateB: Number(r.rateB), rateC: Number(r.rateC) }
    })
    setRates(ratesMap)

    // Get sales
    const salesRes = await fetch('/api/factory-sales')
    const sales = await salesRes.json()

    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0)

    const result: FactorySummary[] = factories.map(f => {
      const factorySales = sales.filter((s: { factoryId: string; date: string }) => {
        const d = new Date(s.date)
        return s.factoryId === f.id && d >= startDate && d <= endDate
      })

      const qtyA = factorySales.reduce((s: number, c: { qtyA: number }) => s + Number(c.qtyA), 0)
      const qtyB = factorySales.reduce((s: number, c: { qtyB: number }) => s + Number(c.qtyB), 0)
      const qtyC = factorySales.reduce((s: number, c: { qtyC: number }) => s + Number(c.qtyC), 0)
      const advance = factorySales.reduce((s: number, c: { advance: number }) => s + Number(c.advance), 0)

      const rate = ratesMap[f.id] || { rateA: 0, rateB: 0, rateC: 0 }
      const amount = qtyA * rate.rateA + qtyB * rate.rateB + qtyC * rate.rateC

      return { factoryId: f.id, name: f.name, qtyA, qtyB, qtyC, amount, advance, balance: amount - advance }
    }).filter(s => s.qtyA > 0 || s.qtyB > 0 || s.qtyC > 0 || s.advance > 0)

    setSummary(result)
    setLoading(false)
  }

  const totals = summary.reduce((t, s) => ({
    qty: t.qty + s.qtyA + s.qtyB + s.qtyC,
    amount: t.amount + s.amount,
    advance: t.advance + s.advance,
    balance: t.balance + s.balance,
  }), { qty: 0, amount: 0, advance: 0, balance: 0 })

  return (
    <DashboardLayout>
      <div className="max-w-5xl">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">🏭 Factory Settlement</h1>

        <div className="flex gap-4 mb-4 items-end flex-wrap">
          <div>
            <label className="block text-sm font-medium mb-1">Month</label>
            <select value={month} onChange={(e) => setMonth(parseInt(e.target.value))} className="border rounded px-3 py-2">
              {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Year</label>
            <select value={year} onChange={(e) => setYear(parseInt(e.target.value))} className="border rounded px-3 py-2">
              <option value={2025}>2025</option>
              <option value={2026}>2026</option>
            </select>
          </div>
          <button onClick={() => window.print()} className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">🖨️ Print</button>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-blue-100">
              <tr>
                <th className="px-3 py-2 text-left">Factory</th>
                <th className="px-3 py-2 text-right">Qty A</th>
                <th className="px-3 py-2 text-right">Qty B</th>
                <th className="px-3 py-2 text-right">Qty C</th>
                <th className="px-3 py-2 text-right">Total Kg</th>
                <th className="px-3 py-2 text-right">Amount</th>
                <th className="px-3 py-2 text-right">Advance</th>
                <th className="px-3 py-2 text-right font-bold">Balance</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : summary.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">No sales for this month.</td></tr>
              ) : summary.map((s) => (
                <tr key={s.factoryId} className={`border-t hover:bg-gray-50 ${s.balance > 0 ? 'bg-green-50' : ''}`}>
                  <td className="px-3 py-2 font-medium">{s.name}</td>
                  <td className="px-3 py-2 text-right">{s.qtyA.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">{s.qtyB.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">{s.qtyC.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right font-medium">{(s.qtyA + s.qtyB + s.qtyC).toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">₹{s.amount.toLocaleString()}</td>
                  <td className="px-3 py-2 text-right text-orange-600">₹{s.advance.toLocaleString()}</td>
                  <td className={`px-3 py-2 text-right font-bold ${s.balance > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ₹{s.balance.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
            {summary.length > 0 && (
              <tfoot className="bg-blue-50 font-semibold">
                <tr>
                  <td colSpan={4} className="px-3 py-2">TOTAL</td>
                  <td className="px-3 py-2 text-right">{totals.qty.toFixed(1)} kg</td>
                  <td className="px-3 py-2 text-right">₹{totals.amount.toLocaleString()}</td>
                  <td className="px-3 py-2 text-right text-orange-600">₹{totals.advance.toLocaleString()}</td>
                  <td className={`px-3 py-2 text-right font-bold ${totals.balance > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ₹{totals.balance.toLocaleString()}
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
