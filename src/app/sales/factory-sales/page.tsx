'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface Factory { id: string; idNo: number; name: string }
interface FactorySale {
  id: string
  date: string
  qtyA: number
  qtyB: number
  qtyC: number
  payment: number
  advance: number
  factory: Factory
}

export default function FactorySalesPage() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [factories, setFactories] = useState<Factory[]>([])
  const [sales, setSales] = useState<FactorySale[]>([])
  const [rates, setRates] = useState({ fRateA: 0, fRateB: 0, fRateC: 0 })
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ factoryId: '', qtyA: 0, qtyB: 0, qtyC: 0, advance: 0 })

  useEffect(() => { fetchFactories() }, [])
  useEffect(() => { fetchSales(); fetchRates() }, [date])

  const fetchFactories = async () => {
    const res = await fetch('/api/factories')
    setFactories(await res.json())
  }

  const fetchSales = async () => {
    setLoading(true)
    const res = await fetch(`/api/factory-sales?date=${date}`)
    setSales(await res.json())
    setLoading(false)
  }

  const fetchRates = async () => {
    const d = new Date(date)
    const res = await fetch('/api/purchase-rates')
    const data = await res.json()
    const monthRate = data.find((r: { month: number; year: number }) => r.month === d.getMonth() + 1 && r.year === d.getFullYear())
    if (monthRate) {
      setRates({ fRateA: Number(monthRate.fRateA), fRateB: Number(monthRate.fRateB), fRateC: Number(monthRate.fRateC) })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await fetch('/api/factory-sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, ...form })
    })
    fetchSales()
    setShowForm(false)
    setForm({ factoryId: '', qtyA: 0, qtyB: 0, qtyC: 0, advance: 0 })
  }

  const handleDelete = async (id: string) => {
    if (confirm('Delete this sale?')) {
      await fetch(`/api/factory-sales/${id}`, { method: 'DELETE' })
      fetchSales()
    }
  }

  const calcAmount = (qA: number, qB: number, qC: number) => 
    qA * rates.fRateA + qB * rates.fRateB + qC * rates.fRateC

  const totalA = sales.reduce((s, c) => s + Number(c.qtyA), 0)
  const totalB = sales.reduce((s, c) => s + Number(c.qtyB), 0)
  const totalC = sales.reduce((s, c) => s + Number(c.qtyC), 0)
  const totalKg = totalA + totalB + totalC
  const totalAmt = calcAmount(totalA, totalB, totalC)

  return (
    <DashboardLayout>
      <div className="max-w-5xl">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">🏭 Factory Sales</h1>

        <div className="flex gap-4 mb-4 items-end flex-wrap">
          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="border rounded px-3 py-2" />
          </div>
          <button onClick={() => setShowForm(true)} className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700">+ New Sale</button>
        </div>

        <div className="mb-4 text-sm bg-yellow-50 p-3 rounded">
          <strong>Factory Rates:</strong> A: ₹{rates.fRateA.toFixed(2)} | B: ₹{rates.fRateB.toFixed(2)} | C: ₹{rates.fRateC.toFixed(2)}
          {rates.fRateA === 0 && <span className="text-red-500 ml-2">(Set rates in Masters → Purchase Rate)</span>}
        </div>

        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-[420px]">
              <h2 className="text-lg font-semibold mb-4 text-red-700 underline">FACTORY SALE</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Factory *</label>
                  <select value={form.factoryId} onChange={(e) => setForm({ ...form, factoryId: e.target.value })} className="w-full border rounded px-3 py-2" required>
                    <option value="">Select Factory</option>
                    {factories.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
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
                  <label className="block text-sm font-medium mb-1">Advance Received</label>
                  <input type="number" value={form.advance} onChange={(e) => setForm({ ...form, advance: parseFloat(e.target.value) || 0 })} className="w-full border rounded px-3 py-2" />
                </div>
                <div className="bg-gray-50 p-2 rounded text-sm">
                  <strong>Est. Amount:</strong> ₹{calcAmount(form.qtyA, form.qtyB, form.qtyC).toLocaleString()}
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
                <th className="px-3 py-2 text-left">Factory</th>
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
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : sales.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">No sales for this date.</td></tr>
              ) : sales.map((s) => {
                const qA = Number(s.qtyA), qB = Number(s.qtyB), qC = Number(s.qtyC)
                const total = qA + qB + qC
                const amt = calcAmount(qA, qB, qC)
                return (
                  <tr key={s.id} className="border-t hover:bg-gray-50">
                    <td className="px-3 py-2 font-medium">{s.factory.name}</td>
                    <td className="px-3 py-2 text-right">{qA.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right">{qB.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right">{qC.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right font-medium">{total.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right">₹{amt.toLocaleString()}</td>
                    <td className="px-3 py-2 text-right text-green-600">{Number(s.advance) > 0 ? `₹${Number(s.advance).toLocaleString()}` : '-'}</td>
                    <td className="px-3 py-2 text-center">
                      <button onClick={() => handleDelete(s.id)} className="text-red-600 hover:text-red-800">Del</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
            {sales.length > 0 && (
              <tfoot className="bg-green-50 font-semibold">
                <tr>
                  <td className="px-3 py-2">TOTAL</td>
                  <td className="px-3 py-2 text-right">{totalA.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">{totalB.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">{totalC.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">{totalKg.toFixed(1)} kg</td>
                  <td className="px-3 py-2 text-right">₹{totalAmt.toLocaleString()}</td>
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
