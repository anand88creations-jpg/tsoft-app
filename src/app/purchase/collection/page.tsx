'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface Route { id: string; code: string; name: string }
interface Supplier { id: string; idNo: number; name: string; place: string | null; route: Route }
interface Collection {
  id: string
  date: string
  supplierId: string
  qtyA: number
  qtyB: number
  qtyC: number
  payment: number
  receipt: number
  supplier: Supplier
}

export default function CollectionPage() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [routes, setRoutes] = useState<Route[]>([])
  const [routeId, setRouteId] = useState('')
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [rates, setRates] = useState({ sRateA: 0, sRateB: 0, sRateC: 0 })
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ supplierId: '', qtyA: 0, qtyB: 0, qtyC: 0, payment: 0 })

  useEffect(() => { fetchRoutes() }, [])
  useEffect(() => { if (routeId) { fetchSuppliers(); fetchCollections() } }, [routeId, date])
  useEffect(() => { fetchRates() }, [date])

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

  const fetchCollections = async () => {
    setLoading(true)
    const res = await fetch(`/api/collections?date=${date}&routeId=${routeId}`)
    setCollections(await res.json())
    setLoading(false)
  }

  const fetchRates = async () => {
    const d = new Date(date)
    const res = await fetch('/api/purchase-rates')
    const data = await res.json()
    const monthRate = data.find((r: { month: number; year: number }) => r.month === d.getMonth() + 1 && r.year === d.getFullYear())
    if (monthRate) {
      setRates({ sRateA: Number(monthRate.sRateA), sRateB: Number(monthRate.sRateB), sRateC: Number(monthRate.sRateC) })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await fetch('/api/collections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, ...form })
    })
    fetchCollections()
    setShowForm(false)
    setForm({ supplierId: '', qtyA: 0, qtyB: 0, qtyC: 0, payment: 0 })
  }

  const handleDelete = async (id: string) => {
    if (confirm('Delete this entry?')) {
      await fetch(`/api/collections/${id}`, { method: 'DELETE' })
      fetchCollections()
    }
  }

  const calcAmount = (qA: number, qB: number, qC: number) => 
    qA * rates.sRateA + qB * rates.sRateB + qC * rates.sRateC

  const totalA = collections.reduce((s, c) => s + Number(c.qtyA), 0)
  const totalB = collections.reduce((s, c) => s + Number(c.qtyB), 0)
  const totalC = collections.reduce((s, c) => s + Number(c.qtyC), 0)
  const totalKg = totalA + totalB + totalC
  const totalAmt = calcAmount(totalA, totalB, totalC)

  return (
    <DashboardLayout>
      <div className="max-w-5xl">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">📥 Daily Collection Entry</h1>

        <div className="flex gap-4 mb-4 items-end flex-wrap">
          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Route</label>
            <select value={routeId} onChange={(e) => setRouteId(e.target.value)} className="border rounded px-3 py-2 bg-teal-600 text-white">
              {routes.map((r) => <option key={r.id} value={r.id}>{r.code} - {r.name}</option>)}
            </select>
          </div>
          <button onClick={() => setShowForm(true)} className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700">+ Add Entry</button>
        </div>

        <div className="mb-4 text-sm bg-yellow-50 p-3 rounded">
          <strong>Supplier Rates:</strong> A: ₹{rates.sRateA.toFixed(2)} | B: ₹{rates.sRateB.toFixed(2)} | C: ₹{rates.sRateC.toFixed(2)}
          {rates.sRateA === 0 && <span className="text-red-500 ml-2">(Set rates in Masters → Purchase Rate)</span>}
        </div>

        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-[400px]">
              <h2 className="text-lg font-semibold mb-4 text-red-700 underline">COLLECTION ENTRY</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Supplier *</label>
                  <select value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })} className="w-full border rounded px-3 py-2" required>
                    <option value="">Select Supplier</option>
                    {suppliers.map((s) => <option key={s.id} value={s.id}>{s.idNo} - {s.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Qty A</label>
                    <input type="number" step="0.1" value={form.qtyA} onChange={(e) => setForm({ ...form, qtyA: parseFloat(e.target.value) || 0 })} className="w-full border rounded px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Qty B</label>
                    <input type="number" step="0.1" value={form.qtyB} onChange={(e) => setForm({ ...form, qtyB: parseFloat(e.target.value) || 0 })} className="w-full border rounded px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Qty C</label>
                    <input type="number" step="0.1" value={form.qtyC} onChange={(e) => setForm({ ...form, qtyC: parseFloat(e.target.value) || 0 })} className="w-full border rounded px-3 py-2" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Advance Payment</label>
                  <input type="number" step="1" value={form.payment} onChange={(e) => setForm({ ...form, payment: parseFloat(e.target.value) || 0 })} className="w-full border rounded px-3 py-2" />
                </div>
                <div className="bg-gray-50 p-2 rounded text-sm">
                  <strong>Est. Amount:</strong> ₹{calcAmount(form.qtyA, form.qtyB, form.qtyC).toFixed(2)}
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 bg-teal-600 text-white py-2 rounded hover:bg-teal-700">Save</button>
                  <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-200 py-2 rounded hover:bg-gray-300">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-blue-100">
              <tr>
                <th className="px-3 py-2 text-left">ID</th>
                <th className="px-3 py-2 text-left">Supplier</th>
                <th className="px-3 py-2 text-right">A</th>
                <th className="px-3 py-2 text-right">B</th>
                <th className="px-3 py-2 text-right">C</th>
                <th className="px-3 py-2 text-right">Total</th>
                <th className="px-3 py-2 text-right">Amount</th>
                <th className="px-3 py-2 text-right">Advance</th>
                <th className="px-3 py-2 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : collections.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">No entries. Add your first collection!</td></tr>
              ) : collections.map((c) => {
                const qA = Number(c.qtyA), qB = Number(c.qtyB), qC = Number(c.qtyC)
                const total = qA + qB + qC
                const amt = calcAmount(qA, qB, qC)
                return (
                  <tr key={c.id} className="border-t hover:bg-gray-50">
                    <td className="px-3 py-2 font-medium">{c.supplier.idNo}</td>
                    <td className="px-3 py-2">{c.supplier.name}</td>
                    <td className="px-3 py-2 text-right">{qA.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right">{qB.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right">{qC.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right font-medium">{total.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right">₹{amt.toFixed(0)}</td>
                    <td className="px-3 py-2 text-right text-orange-600">{Number(c.payment) > 0 ? `₹${Number(c.payment).toFixed(0)}` : '-'}</td>
                    <td className="px-3 py-2 text-center">
                      <button onClick={() => handleDelete(c.id)} className="text-red-600 hover:text-red-800">Del</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
            {collections.length > 0 && (
              <tfoot className="bg-green-50 font-semibold">
                <tr>
                  <td colSpan={2} className="px-3 py-2">TOTAL ({collections.length} entries)</td>
                  <td className="px-3 py-2 text-right">{totalA.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">{totalB.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">{totalC.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">{totalKg.toFixed(1)} kg</td>
                  <td className="px-3 py-2 text-right">₹{totalAmt.toFixed(0)}</td>
                  <td colSpan={2}></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </DashboardLayout>
  )
}
