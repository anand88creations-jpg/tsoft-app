'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface Route { id: string; code: string; name: string }
interface SupplierSummary {
  supplierId: string
  idNo: number
  name: string
  route: string
  openingBal: number
  qtyA: number
  qtyB: number
  qtyC: number
  totalQty: number
  amount: number
  total: number
  advance: number
  balance: number
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export default function ArrearsSummaryPage() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [routes, setRoutes] = useState<Route[]>([])
  const [routeId, setRouteId] = useState('')
  const [data, setData] = useState<{ suppliers: SupplierSummary[]; rates: { sRateA: number; sRateB: number; sRateC: number } | null }>({ suppliers: [], rates: null })
  const [loading, setLoading] = useState(false)

  useEffect(() => { fetchRoutes() }, [])
  useEffect(() => { fetchSummary() }, [month, year, routeId])

  const fetchRoutes = async () => {
    const res = await fetch('/api/routes')
    const data = await res.json()
    setRoutes([{ id: '', code: 'ALL', name: 'All Routes' }, ...data])
  }

  const fetchSummary = async () => {
    setLoading(true)
    const url = `/api/arrears/summary?month=${month}&year=${year}${routeId ? `&routeId=${routeId}` : ''}`
    const res = await fetch(url)
    setData(await res.json())
    setLoading(false)
  }

  const totals = data.suppliers.reduce((t, s) => ({
    qty: t.qty + s.totalQty,
    amount: t.amount + s.amount,
    advance: t.advance + s.advance,
    balance: t.balance + s.balance,
  }), { qty: 0, amount: 0, advance: 0, balance: 0 })

  return (
    <DashboardLayout>
      <div className="max-w-6xl">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">📊 Arrears Summary</h1>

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
          <div>
            <label className="block text-sm font-medium mb-1">Route</label>
            <select value={routeId} onChange={(e) => setRouteId(e.target.value)} className="border rounded px-3 py-2 bg-teal-600 text-white">
              {routes.map((r) => <option key={r.id} value={r.id}>{r.code} - {r.name}</option>)}
            </select>
          </div>
          <button onClick={() => window.print()} className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">🖨️ Print</button>
        </div>

        {data.rates && (
          <div className="mb-4 text-sm bg-yellow-50 p-3 rounded">
            <strong>Supplier Rates:</strong> A: ₹{Number(data.rates.sRateA).toFixed(2)} | B: ₹{Number(data.rates.sRateB).toFixed(2)} | C: ₹{Number(data.rates.sRateC).toFixed(2)}
          </div>
        )}

        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-blue-100">
              <tr>
                <th className="px-2 py-2 text-left">ID</th>
                <th className="px-2 py-2 text-left">Supplier</th>
                <th className="px-2 py-2 text-left">Route</th>
                <th className="px-2 py-2 text-right">O.B</th>
                <th className="px-2 py-2 text-right">Qty</th>
                <th className="px-2 py-2 text-right">Amount</th>
                <th className="px-2 py-2 text-right">Total</th>
                <th className="px-2 py-2 text-right">Advance</th>
                <th className="px-2 py-2 text-right font-bold">Balance</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : data.suppliers.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">No data for this period.</td></tr>
              ) : data.suppliers.map((s) => (
                <tr key={s.supplierId} className={`border-t hover:bg-gray-50 ${s.balance < 0 ? 'bg-red-50' : s.balance > 0 ? 'bg-green-50' : ''}`}>
                  <td className="px-2 py-2 font-medium">{s.idNo}</td>
                  <td className="px-2 py-2">{s.name}</td>
                  <td className="px-2 py-2 text-gray-500">{s.route}</td>
                  <td className="px-2 py-2 text-right">{s.openingBal > 0 ? `₹${s.openingBal.toLocaleString()}` : '-'}</td>
                  <td className="px-2 py-2 text-right">{s.totalQty.toFixed(1)}</td>
                  <td className="px-2 py-2 text-right">₹{s.amount.toLocaleString()}</td>
                  <td className="px-2 py-2 text-right">₹{s.total.toLocaleString()}</td>
                  <td className="px-2 py-2 text-right text-orange-600">{s.advance > 0 ? `₹${s.advance.toLocaleString()}` : '-'}</td>
                  <td className={`px-2 py-2 text-right font-bold ${s.balance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                    ₹{s.balance.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
            {data.suppliers.length > 0 && (
              <tfoot className="bg-blue-50 font-semibold">
                <tr>
                  <td colSpan={4} className="px-2 py-2">TOTAL ({data.suppliers.length} suppliers)</td>
                  <td className="px-2 py-2 text-right">{totals.qty.toFixed(1)} kg</td>
                  <td className="px-2 py-2 text-right">₹{totals.amount.toLocaleString()}</td>
                  <td className="px-2 py-2 text-right">-</td>
                  <td className="px-2 py-2 text-right text-orange-600">₹{totals.advance.toLocaleString()}</td>
                  <td className={`px-2 py-2 text-right font-bold ${totals.balance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                    ₹{totals.balance.toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        <div className="mt-4 text-sm text-gray-500">
          <p><span className="inline-block w-4 h-4 bg-green-50 border mr-1"></span> Positive balance = Payment due to supplier</p>
          <p><span className="inline-block w-4 h-4 bg-red-50 border mr-1"></span> Negative balance = Supplier owes you (excess advance)</p>
        </div>
      </div>
    </DashboardLayout>
  )
}
