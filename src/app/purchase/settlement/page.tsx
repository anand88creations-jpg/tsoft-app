'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface Route { id: string; code: string; name: string }
interface Supplier { id: string; idNo: number; name: string; route: Route }
interface Settlement {
  id: string
  supplierId: string
  month: number
  year: number
  rateA: number; rateB: number; rateC: number
  totalQtyA: number; totalQtyB: number; totalQtyC: number
  amountA: number; amountB: number; amountC: number
  totalAmount: number
  totalAdvance: number
  arrears: number
  generated: boolean
  supplier: Supplier
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export default function SettlementPage() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [routes, setRoutes] = useState<Route[]>([])
  const [routeId, setRouteId] = useState('')
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [settlements, setSettlements] = useState<Settlement[]>([])
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)

  useEffect(() => { fetchRoutes() }, [])
  useEffect(() => { if (routeId) fetchSuppliers() }, [routeId])
  useEffect(() => { if (routeId) fetchSettlements() }, [month, year, routeId])

  const fetchRoutes = async () => {
    const res = await fetch('/api/routes')
    const data = await res.json()
    setRoutes(data)
    if (data.length > 0) setRouteId(data[0].id)
  }

  const fetchSuppliers = async () => {
    const res = await fetch(`/api/suppliers?routeId=${routeId}`)
    setSuppliers(await res.json())
  }

  const fetchSettlements = async () => {
    setLoading(true)
    const res = await fetch(`/api/settlements?month=${month}&year=${year}&routeId=${routeId}`)
    setSettlements(await res.json())
    setLoading(false)
  }

  const generateAll = async () => {
    setGenerating(true)
    for (const supplier of suppliers) {
      await fetch('/api/settlements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month, year, supplierId: supplier.id })
      })
    }
    await fetchSettlements()
    setGenerating(false)
  }

  const totals = settlements.reduce((t, s) => ({
    qty: t.qty + Number(s.totalQtyA) + Number(s.totalQtyB) + Number(s.totalQtyC),
    amount: t.amount + Number(s.totalAmount),
    advance: t.advance + Number(s.totalAdvance),
    arrears: t.arrears + Number(s.arrears),
  }), { qty: 0, amount: 0, advance: 0, arrears: 0 })

  return (
    <DashboardLayout>
      <div className="max-w-6xl">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">📜 Settlement Bill</h1>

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
              <option value={2024}>2024</option>
              <option value={2025}>2025</option>
              <option value={2026}>2026</option>
              <option value={2027}>2027</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Route</label>
            <select value={routeId} onChange={(e) => setRouteId(e.target.value)} className="border rounded px-3 py-2 bg-teal-600 text-white">
              {routes.map((r) => <option key={r.id} value={r.id}>{r.code} - {r.name}</option>)}
            </select>
          </div>
          <button onClick={generateAll} disabled={generating} className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 disabled:opacity-50">
            {generating ? 'Generating...' : '⚡ Generate All'}
          </button>
          <button onClick={() => window.print()} className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">🖨️ Print</button>
        </div>

        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-blue-100">
              <tr>
                <th className="px-2 py-2 text-left">ID</th>
                <th className="px-2 py-2 text-left">Supplier</th>
                <th className="px-2 py-2 text-right">Qty A</th>
                <th className="px-2 py-2 text-right">Qty B</th>
                <th className="px-2 py-2 text-right">Qty C</th>
                <th className="px-2 py-2 text-right">Total Qty</th>
                <th className="px-2 py-2 text-right">Amount</th>
                <th className="px-2 py-2 text-right">Advance</th>
                <th className="px-2 py-2 text-right font-bold">Arrears</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : settlements.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">No settlements. Click "Generate All" to create.</td></tr>
              ) : settlements.map((s) => {
                const totalQty = Number(s.totalQtyA) + Number(s.totalQtyB) + Number(s.totalQtyC)
                return (
                  <tr key={s.id} className={`border-t hover:bg-gray-50 ${Number(s.arrears) > 0 ? 'bg-green-50' : Number(s.arrears) < 0 ? 'bg-red-50' : ''}`}>
                    <td className="px-2 py-2 font-medium">{s.supplier.idNo}</td>
                    <td className="px-2 py-2">{s.supplier.name}</td>
                    <td className="px-2 py-2 text-right">{Number(s.totalQtyA).toFixed(1)}</td>
                    <td className="px-2 py-2 text-right">{Number(s.totalQtyB).toFixed(1)}</td>
                    <td className="px-2 py-2 text-right">{Number(s.totalQtyC).toFixed(1)}</td>
                    <td className="px-2 py-2 text-right font-medium">{totalQty.toFixed(1)}</td>
                    <td className="px-2 py-2 text-right">₹{Number(s.totalAmount).toLocaleString()}</td>
                    <td className="px-2 py-2 text-right text-orange-600">₹{Number(s.totalAdvance).toLocaleString()}</td>
                    <td className={`px-2 py-2 text-right font-bold ${Number(s.arrears) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      ₹{Number(s.arrears).toLocaleString()}
                    </td>
                  </tr>
                )
              })}
            </tbody>
            {settlements.length > 0 && (
              <tfoot className="bg-blue-50 font-semibold">
                <tr>
                  <td colSpan={5} className="px-2 py-2">TOTAL ({settlements.length} suppliers)</td>
                  <td className="px-2 py-2 text-right">{totals.qty.toFixed(1)} kg</td>
                  <td className="px-2 py-2 text-right">₹{totals.amount.toLocaleString()}</td>
                  <td className="px-2 py-2 text-right text-orange-600">₹{totals.advance.toLocaleString()}</td>
                  <td className={`px-2 py-2 text-right font-bold ${totals.arrears > 0 ? 'text-green-600' : 'text-red-600'}`}>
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
