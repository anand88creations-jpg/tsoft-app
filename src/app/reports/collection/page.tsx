'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface Route { id: string; code: string; name: string }
interface Collection {
  id: string
  date: string
  qtyA: number
  qtyB: number
  qtyC: number
  supplier: { idNo: number; name: string; route: { code: string } }
}

export default function CollectionReportPage() {
  const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0])
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0])
  const [routes, setRoutes] = useState<Route[]>([])
  const [routeId, setRouteId] = useState('')
  const [collections, setCollections] = useState<Collection[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => { fetchRoutes() }, [])
  useEffect(() => { fetchCollections() }, [startDate, endDate, routeId])

  const fetchRoutes = async () => {
    const res = await fetch('/api/routes')
    const data = await res.json()
    setRoutes([{ id: '', code: 'ALL', name: 'All Routes' }, ...data])
  }

  const fetchCollections = async () => {
    setLoading(true)
    // Fetch all collections and filter client-side for date range
    const res = await fetch(`/api/collections${routeId ? `?routeId=${routeId}` : ''}`)
    const data: Collection[] = await res.json()
    const filtered = data.filter(c => {
      const d = new Date(c.date)
      return d >= new Date(startDate) && d <= new Date(endDate)
    })
    setCollections(filtered)
    setLoading(false)
  }

  // Group by date
  const byDate = collections.reduce((acc, c) => {
    const d = new Date(c.date).toLocaleDateString('en-IN')
    if (!acc[d]) acc[d] = []
    acc[d].push(c)
    return acc
  }, {} as Record<string, Collection[]>)

  const totalA = collections.reduce((s, c) => s + Number(c.qtyA), 0)
  const totalB = collections.reduce((s, c) => s + Number(c.qtyB), 0)
  const totalC = collections.reduce((s, c) => s + Number(c.qtyC), 0)
  const totalKg = totalA + totalB + totalC

  return (
    <DashboardLayout>
      <div className="max-w-5xl">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">📋 Collection Report</h1>

        <div className="flex gap-4 mb-4 items-end flex-wrap">
          <div>
            <label className="block text-sm font-medium mb-1">From</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">To</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Route</label>
            <select value={routeId} onChange={(e) => setRouteId(e.target.value)} className="border rounded px-3 py-2 bg-teal-600 text-white">
              {routes.map((r) => <option key={r.id} value={r.id}>{r.code} - {r.name}</option>)}
            </select>
          </div>
          <button onClick={() => window.print()} className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">🖨️ Print</button>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-blue-100">
              <tr>
                <th className="px-3 py-2 text-left">Date</th>
                <th className="px-3 py-2 text-left">Route</th>
                <th className="px-3 py-2 text-left">ID</th>
                <th className="px-3 py-2 text-left">Supplier</th>
                <th className="px-3 py-2 text-right">A</th>
                <th className="px-3 py-2 text-right">B</th>
                <th className="px-3 py-2 text-right">C</th>
                <th className="px-3 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : collections.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">No collections for this period.</td></tr>
              ) : Object.entries(byDate).map(([date, items]) => (
                items.map((c, i) => {
                  const qA = Number(c.qtyA), qB = Number(c.qtyB), qC = Number(c.qtyC)
                  return (
                    <tr key={c.id} className="border-t hover:bg-gray-50">
                      <td className="px-3 py-2">{i === 0 ? date : ''}</td>
                      <td className="px-3 py-2">{c.supplier.route.code}</td>
                      <td className="px-3 py-2 font-medium">{c.supplier.idNo}</td>
                      <td className="px-3 py-2">{c.supplier.name}</td>
                      <td className="px-3 py-2 text-right">{qA.toFixed(1)}</td>
                      <td className="px-3 py-2 text-right">{qB.toFixed(1)}</td>
                      <td className="px-3 py-2 text-right">{qC.toFixed(1)}</td>
                      <td className="px-3 py-2 text-right font-medium">{(qA + qB + qC).toFixed(1)}</td>
                    </tr>
                  )
                })
              ))}
            </tbody>
            {collections.length > 0 && (
              <tfoot className="bg-green-50 font-semibold">
                <tr>
                  <td colSpan={4} className="px-3 py-2">TOTAL ({collections.length} entries)</td>
                  <td className="px-3 py-2 text-right">{totalA.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">{totalB.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">{totalC.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">{totalKg.toFixed(1)} kg</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </DashboardLayout>
  )
}
