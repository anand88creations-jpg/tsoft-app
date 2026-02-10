'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface Route { id: string; code: string; name: string }
interface Supplier { id: string; idNo: number; name: string }
interface Advance {
  id: string
  date: string
  amount: number
  type: string
  remark: string | null
  supplier: Supplier
}

export default function ArrearsAdvancePage() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [routes, setRoutes] = useState<Route[]>([])
  const [routeId, setRouteId] = useState('')
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [advances, setAdvances] = useState<Advance[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  
  const d = new Date(date)
  const month = d.getMonth() + 1
  const year = d.getFullYear()
  
  const [form, setForm] = useState({ supplierId: '', amount: 0, type: 'WEEKLY', remark: '', postMonth: new Date().getMonth() + 1, postYear: new Date().getFullYear() })

  useEffect(() => { fetchRoutes() }, [])
  useEffect(() => { if (routeId) fetchSuppliers() }, [routeId])
  useEffect(() => { fetchAdvances() }, [month, year])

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

  const fetchAdvances = async () => {
    setLoading(true)
    const res = await fetch(`/api/advances?month=${month}&year=${year}`)
    setAdvances(await res.json())
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // For ARREARS type, use the selected postMonth/postYear
    const postMonth = form.type === 'ARREARS' ? form.postMonth : month
    const postYear = form.type === 'ARREARS' ? form.postYear : year
    
    await fetch('/api/advances', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        date, 
        supplierId: form.supplierId,
        amount: form.amount,
        type: form.type,
        remark: form.remark,
        month: postMonth,
        year: postYear
      })
    })
    fetchAdvances()
    setShowForm(false)
    setForm({ supplierId: '', amount: 0, type: 'WEEKLY', remark: '', postMonth: new Date().getMonth() + 1, postYear: new Date().getFullYear() })
  }

  const handleDelete = async (id: string) => {
    if (confirm('Delete this advance?')) {
      await fetch(`/api/advances/${id}`, { method: 'DELETE' })
      fetchAdvances()
    }
  }

  const totalAdvance = advances.reduce((s, a) => s + Number(a.amount), 0)

  return (
    <DashboardLayout>
      <div className="max-w-5xl">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">💰 Arrears Advance</h1>

        <div className="flex gap-4 mb-4 items-end flex-wrap">
          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="border rounded px-3 py-2" />
          </div>
          <div className="bg-blue-50 px-4 py-2 rounded">
            <span className="text-sm font-medium">Month: </span>
            <span className="font-bold">{d.toLocaleString('default', { month: 'long' })} {year}</span>
          </div>
          <button onClick={() => setShowForm(true)} className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700">+ New Advance</button>
        </div>

        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-[400px]">
              <h2 className="text-lg font-semibold mb-4 text-red-700 underline">NEW ADVANCE</h2>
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
                    <label className="block text-sm font-medium mb-1">Amount (₹) *</label>
                    <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: parseFloat(e.target.value) || 0 })} className="w-full border rounded px-3 py-2" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Type</label>
                    <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full border rounded px-3 py-2">
                      <option value="WEEKLY">Weekly</option>
                      <option value="ARREARS">Arrears</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                </div>
                
                {/* Month selection for ARREARS type */}
                {form.type === 'ARREARS' && (
                  <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
                    <p className="text-sm text-yellow-800 mb-2">⚠️ Arrears advance will be posted to the selected month&apos;s accounts:</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Post to Month</label>
                        <select 
                          value={form.postMonth} 
                          onChange={(e) => setForm({ ...form, postMonth: parseInt(e.target.value) })} 
                          className="w-full border rounded px-3 py-2"
                        >
                          {[...Array(12)].map((_, i) => (
                            <option key={i} value={i + 1}>
                              {new Date(2000, i).toLocaleString('default', { month: 'long' })}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Post to Year</label>
                        <select 
                          value={form.postYear} 
                          onChange={(e) => setForm({ ...form, postYear: parseInt(e.target.value) })} 
                          className="w-full border rounded px-3 py-2"
                        >
                          {[2024, 2025, 2026, 2027].map(y => (
                            <option key={y} value={y}>{y}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium mb-1">Remark</label>
                  <input type="text" value={form.remark} onChange={(e) => setForm({ ...form, remark: e.target.value })} className="w-full border rounded px-3 py-2" />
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
                <th className="px-3 py-2 text-left">Date</th>
                <th className="px-3 py-2 text-left">ID</th>
                <th className="px-3 py-2 text-left">Supplier</th>
                <th className="px-3 py-2 text-left">Type</th>
                <th className="px-3 py-2 text-right">Amount</th>
                <th className="px-3 py-2 text-left">Remark</th>
                <th className="px-3 py-2 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : advances.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No advances for this month.</td></tr>
              ) : advances.map((a) => (
                <tr key={a.id} className="border-t hover:bg-gray-50">
                  <td className="px-3 py-2">{new Date(a.date).toLocaleDateString('en-IN')}</td>
                  <td className="px-3 py-2 font-medium">{a.supplier.idNo}</td>
                  <td className="px-3 py-2">{a.supplier.name}</td>
                  <td className="px-3 py-2">
                    <span className={`px-2 py-0.5 rounded text-xs ${a.type === 'WEEKLY' ? 'bg-blue-100 text-blue-700' : a.type === 'ARREARS' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100'}`}>
                      {a.type}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right font-medium">₹{Number(a.amount).toLocaleString()}</td>
                  <td className="px-3 py-2 text-gray-500">{a.remark || '-'}</td>
                  <td className="px-3 py-2 text-center">
                    <button onClick={() => handleDelete(a.id)} className="text-red-600 hover:text-red-800">Del</button>
                  </td>
                </tr>
              ))}
            </tbody>
            {advances.length > 0 && (
              <tfoot className="bg-green-50 font-semibold">
                <tr>
                  <td colSpan={4} className="px-3 py-2">TOTAL ({advances.length} entries)</td>
                  <td className="px-3 py-2 text-right">₹{totalAdvance.toLocaleString()}</td>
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
