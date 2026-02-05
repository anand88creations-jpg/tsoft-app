'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface Labour { id: string; idNo: number; name: string; dailyWage: number }
interface Payment {
  id: string
  labourId: string
  daysWorked: number
  overtime: number
  grossAmt: number
  advance: number
  netAmt: number
  labour: Labour
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export default function PaymentPage() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [labours, setLabours] = useState<Labour[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)

  useEffect(() => { fetchLabours() }, [])
  useEffect(() => { fetchPayments() }, [month, year])

  const fetchLabours = async () => {
    const res = await fetch('/api/labours')
    setLabours(await res.json())
  }

  const fetchPayments = async () => {
    setLoading(true)
    const res = await fetch(`/api/labour-payments?month=${month}&year=${year}`)
    setPayments(await res.json())
    setLoading(false)
  }

  const generateAll = async () => {
    setGenerating(true)
    for (const labour of labours) {
      await fetch('/api/labour-payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month, year, labourId: labour.id, advance: 0 })
      })
    }
    await fetchPayments()
    setGenerating(false)
  }

  const totals = payments.reduce((t, p) => ({
    days: t.days + p.daysWorked,
    overtime: t.overtime + Number(p.overtime),
    gross: t.gross + Number(p.grossAmt),
    advance: t.advance + Number(p.advance),
    net: t.net + Number(p.netAmt),
  }), { days: 0, overtime: 0, gross: 0, advance: 0, net: 0 })

  return (
    <DashboardLayout>
      <div className="max-w-5xl">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">💵 Labour Payment</h1>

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
          <button onClick={generateAll} disabled={generating} className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 disabled:opacity-50">
            {generating ? 'Generating...' : '⚡ Generate All'}
          </button>
          <button onClick={() => window.print()} className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">🖨️ Print</button>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-blue-100">
              <tr>
                <th className="px-3 py-2 text-left">ID</th>
                <th className="px-3 py-2 text-left">Name</th>
                <th className="px-3 py-2 text-right">Days</th>
                <th className="px-3 py-2 text-right">OT (hrs)</th>
                <th className="px-3 py-2 text-right">Daily Rate</th>
                <th className="px-3 py-2 text-right">Gross</th>
                <th className="px-3 py-2 text-right">Advance</th>
                <th className="px-3 py-2 text-right font-bold">Net Pay</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : payments.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">No payments. Click "Generate All" to calculate.</td></tr>
              ) : payments.map((p) => (
                <tr key={p.id} className="border-t hover:bg-gray-50">
                  <td className="px-3 py-2 font-medium">{p.labour.idNo}</td>
                  <td className="px-3 py-2">{p.labour.name}</td>
                  <td className="px-3 py-2 text-right">{p.daysWorked}</td>
                  <td className="px-3 py-2 text-right">{Number(p.overtime).toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">₹{Number(p.labour.dailyWage).toLocaleString()}</td>
                  <td className="px-3 py-2 text-right">₹{Number(p.grossAmt).toLocaleString()}</td>
                  <td className="px-3 py-2 text-right text-orange-600">{Number(p.advance) > 0 ? `₹${Number(p.advance).toLocaleString()}` : '-'}</td>
                  <td className="px-3 py-2 text-right font-bold text-green-600">₹{Number(p.netAmt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
            {payments.length > 0 && (
              <tfoot className="bg-blue-50 font-semibold">
                <tr>
                  <td colSpan={2} className="px-3 py-2">TOTAL ({payments.length} labours)</td>
                  <td className="px-3 py-2 text-right">{totals.days}</td>
                  <td className="px-3 py-2 text-right">{totals.overtime.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right">-</td>
                  <td className="px-3 py-2 text-right">₹{totals.gross.toLocaleString()}</td>
                  <td className="px-3 py-2 text-right text-orange-600">₹{totals.advance.toLocaleString()}</td>
                  <td className="px-3 py-2 text-right font-bold text-green-600">₹{totals.net.toLocaleString()}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </DashboardLayout>
  )
}
