'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

const MONTHS = ['April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'January', 'February', 'March']

interface Rate {
  month: number
  year: number
  fRateA: number; fRateB: number; fRateC: number  // Factory rates
  aRateA: number; aRateB: number; aRateC: number  // Additional rates
  sRateA: number; sRateB: number; sRateC: number  // Supplier rates
}

const emptyForm = { fRateA: 0, fRateB: 0, fRateC: 0, aRateA: 0, aRateB: 0, aRateC: 0, sRateA: 0, sRateB: 0, sRateC: 0 }

export default function PurchaseRatePage() {
  const currentFY = new Date().getMonth() >= 3 ? new Date().getFullYear() : new Date().getFullYear() - 1
  const [year, setYear] = useState(currentFY)
  const [rates, setRates] = useState<Rate[]>([])
  const [editing, setEditing] = useState<number | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchRates() }, [year])

  const fetchRates = async () => {
    const res = await fetch('/api/purchase-rates')
    const data = await res.json()
    setRates(data.filter((r: Rate) => r.year === year || r.year === year + 1))
  }

  const getRate = (monthIdx: number) => {
    const actualYear = monthIdx < 9 ? year : year + 1
    const month = monthIdx < 9 ? monthIdx + 4 : monthIdx - 8
    return rates.find(r => r.month === month && r.year === actualYear)
  }

  const handleEdit = (monthIdx: number) => {
    const rate = getRate(monthIdx)
    setForm(rate ? {
      fRateA: Number(rate.fRateA), fRateB: Number(rate.fRateB), fRateC: Number(rate.fRateC),
      aRateA: Number(rate.aRateA), aRateB: Number(rate.aRateB), aRateC: Number(rate.aRateC),
      sRateA: Number(rate.sRateA), sRateB: Number(rate.sRateB), sRateC: Number(rate.sRateC),
    } : emptyForm)
    setEditing(monthIdx)
  }

  const handleSave = async (monthIdx: number) => {
    setSaving(true)
    const actualYear = monthIdx < 9 ? year : year + 1
    const month = monthIdx < 9 ? monthIdx + 4 : monthIdx - 8
    
    await fetch('/api/purchase-rates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ month, year: actualYear, ...form })
    })
    
    await fetchRates()
    setEditing(null)
    setSaving(false)
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">💵 Purchase Rate Configuration</h1>
          <div className="flex items-center gap-2">
            <label className="font-medium">FY:</label>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="border rounded px-3 py-2 bg-teal-600 text-white"
            >
              <option value={2024}>2024-25</option>
              <option value={2025}>2025-26</option>
              <option value={2026}>2026-27</option>
            </select>
          </div>
        </div>

        <p className="text-sm text-gray-600 mb-4">
          <strong>Factory Rate:</strong> What factory pays | <strong>Additional:</strong> Bonus per supplier | <strong>Supplier Rate:</strong> What you pay suppliers
        </p>

        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-blue-100">
              <tr>
                <th className="px-3 py-2 text-left font-semibold" rowSpan={2}>Month</th>
                <th className="px-3 py-2 text-center font-semibold border-l" colSpan={3}>Factory Rate (₹)</th>
                <th className="px-3 py-2 text-center font-semibold border-l" colSpan={3}>Supplier Rate (₹)</th>
                <th className="px-3 py-2 text-center font-semibold border-l" rowSpan={2}>Action</th>
              </tr>
              <tr>
                <th className="px-2 py-1 text-center text-xs border-l">A</th>
                <th className="px-2 py-1 text-center text-xs">B</th>
                <th className="px-2 py-1 text-center text-xs">C</th>
                <th className="px-2 py-1 text-center text-xs border-l">A</th>
                <th className="px-2 py-1 text-center text-xs">B</th>
                <th className="px-2 py-1 text-center text-xs">C</th>
              </tr>
            </thead>
            <tbody>
              {MONTHS.map((month, idx) => {
                const rate = getRate(idx)
                const isEditing = editing === idx

                return (
                  <tr key={month} className="border-t hover:bg-gray-50">
                    <td className="px-3 py-2 font-medium">{month}</td>
                    {isEditing ? (
                      <>
                        <td className="px-1 py-1 border-l"><input type="number" step="0.01" value={form.fRateA} onChange={(e) => setForm({ ...form, fRateA: parseFloat(e.target.value) || 0 })} className="w-16 border rounded px-1 py-1 text-right text-xs" /></td>
                        <td className="px-1 py-1"><input type="number" step="0.01" value={form.fRateB} onChange={(e) => setForm({ ...form, fRateB: parseFloat(e.target.value) || 0 })} className="w-16 border rounded px-1 py-1 text-right text-xs" /></td>
                        <td className="px-1 py-1"><input type="number" step="0.01" value={form.fRateC} onChange={(e) => setForm({ ...form, fRateC: parseFloat(e.target.value) || 0 })} className="w-16 border rounded px-1 py-1 text-right text-xs" /></td>
                        <td className="px-1 py-1 border-l"><input type="number" step="0.01" value={form.sRateA} onChange={(e) => setForm({ ...form, sRateA: parseFloat(e.target.value) || 0 })} className="w-16 border rounded px-1 py-1 text-right text-xs" /></td>
                        <td className="px-1 py-1"><input type="number" step="0.01" value={form.sRateB} onChange={(e) => setForm({ ...form, sRateB: parseFloat(e.target.value) || 0 })} className="w-16 border rounded px-1 py-1 text-right text-xs" /></td>
                        <td className="px-1 py-1"><input type="number" step="0.01" value={form.sRateC} onChange={(e) => setForm({ ...form, sRateC: parseFloat(e.target.value) || 0 })} className="w-16 border rounded px-1 py-1 text-right text-xs" /></td>
                        <td className="px-2 py-1 text-center space-x-1 border-l">
                          <button onClick={() => handleSave(idx)} disabled={saving} className="text-green-600 hover:text-green-800 text-xs">{saving ? '...' : 'Save'}</button>
                          <button onClick={() => setEditing(null)} className="text-gray-500 hover:text-gray-700 text-xs">✕</button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-2 py-2 text-right border-l">{rate ? Number(rate.fRateA).toFixed(2) : '-'}</td>
                        <td className="px-2 py-2 text-right">{rate ? Number(rate.fRateB).toFixed(2) : '-'}</td>
                        <td className="px-2 py-2 text-right">{rate ? Number(rate.fRateC).toFixed(2) : '-'}</td>
                        <td className="px-2 py-2 text-right border-l">{rate ? Number(rate.sRateA).toFixed(2) : '-'}</td>
                        <td className="px-2 py-2 text-right">{rate ? Number(rate.sRateB).toFixed(2) : '-'}</td>
                        <td className="px-2 py-2 text-right">{rate ? Number(rate.sRateC).toFixed(2) : '-'}</td>
                        <td className="px-2 py-2 text-center border-l">
                          <button onClick={() => handleEdit(idx)} className="text-blue-600 hover:text-blue-800 text-xs">Edit</button>
                        </td>
                      </>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  )
}
