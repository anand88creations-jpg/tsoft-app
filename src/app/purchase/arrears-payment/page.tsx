'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface Route { id: string; code: string; name: string }
interface Supplier { id: string; idNo: number; name: string }
interface ArrearPayment { id: string; date: string; amount: number; paid: number; supplier: Supplier }

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export default function ArrearsPaymentPage() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [routes, setRoutes] = useState<Route[]>([])
  const [routeId, setRouteId] = useState('')
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [payments, setPayments] = useState<ArrearPayment[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ supplierId: '', amount: 0, paid: 0 })

  useEffect(() => { fetchRoutes() }, [])
  useEffect(() => { if (routeId) fetchSuppliers() }, [routeId])
  useEffect(() => { fetchPayments() }, [month, year])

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

  const fetchPayments = async () => {
    setLoading(true)
    const res = await fetch(`/api/arrear-payments?month=${month}&year=${year}`)
    setPayments(await res.json())
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await fetch('/api/arrear-payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: new Date().toISOString(), month, year, ...form })
    })
    fetchPayments()
    setShowForm(false)
    setForm({ supplierId: '', amount: 0, paid: 0 })
  }

  const totalAmount = payments.reduce((s, p) => s + Number(p.amount), 0)
  const totalPaid = payments.reduce((s, p) => s + Number(p.paid), 0)

  return (
    <DashboardLayout>
      <div className="max-w-4xl">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">💳 Arrears Payment</h1>
        <p className="text-sm text-gray-500 mb-4">Record payments made against supplier arrears</p>

        <div className="flex gap-4 mb-4 items-end flex-wrap">
          <div>
            <label className="block text-sm font-medium mb-1">For Month</label>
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
          <button onClick={() => setShowForm(true)} className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700">+ Pay Arrears</button>
        </div>

        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-[400px]">
              <h2 className="text-lg font-semibold mb-4 text-red-700 underline">ARREARS PAYMENT</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Route</label>
                  <select value={routeId} onChange={(e) => setRouteId(e.target.value)} className="w-full border rounded px-3 py-2">
                    {routes.map((r) => <option key={r.id} value={r.id}>{r.code} - {r.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Supplier *</label>
                  <select value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })} className="w-full border rounded px-3 py-2" required>
                    <option value="">Select Supplier</option>
                    {suppliers.map((s) => <option key={s.id} value={s.id}>{s.idNo} - {s.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Arrear Amount</label>
                    <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: parseFloat(e.target.value) || 0 })} className="w-full border rounded px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Paid Amount *</label>
                    <input type="number" value={form.paid} onChange={(e) => setForm({ ...form, paid: parseFloat(e.target.value) || 0 })} className="w-full border rounded px-3 py-2" required />
                  </div>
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
                <th className="px-4 py-2 text-left">Date</th>
                <th className="px-4 py-2 text-left">ID</th>
                <th className="px-4 py-2 text-left">Supplier</th>
                <th className="px-4 py-2 text-right">Arrear</th>
                <th className="px-4 py-2 text-right">Paid</th>
                <th className="px-4 py-2 text-right">Balance</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : payments.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No arrear payments for this month.</td></tr>
              ) : payments.map((p) => (
                <tr key={p.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2">{new Date(p.date).toLocaleDateString('en-IN')}</td>
                  <td className="px-4 py-2 font-medium">{p.supplier?.idNo}</td>
                  <td className="px-4 py-2">{p.supplier?.name}</td>
                  <td className="px-4 py-2 text-right">₹{Number(p.amount).toLocaleString()}</td>
                  <td className="px-4 py-2 text-right text-green-600">₹{Number(p.paid).toLocaleString()}</td>
                  <td className="px-4 py-2 text-right text-red-600">₹{(Number(p.amount) - Number(p.paid)).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
            {payments.length > 0 && (
              <tfoot className="bg-green-50 font-semibold">
                <tr>
                  <td colSpan={3} className="px-4 py-2">TOTAL</td>
                  <td className="px-4 py-2 text-right">₹{totalAmount.toLocaleString()}</td>
                  <td className="px-4 py-2 text-right text-green-600">₹{totalPaid.toLocaleString()}</td>
                  <td className="px-4 py-2 text-right text-red-600">₹{(totalAmount - totalPaid).toLocaleString()}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </DashboardLayout>
  )
}
