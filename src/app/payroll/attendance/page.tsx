'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface Labour { id: string; idNo: number; name: string; dailyWage: number }
interface Attendance { id: string; labourId: string; date: string; present: boolean; overtime: number }

export default function AttendancePage() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [labours, setLabours] = useState<Labour[]>([])
  const [attendance, setAttendance] = useState<Record<string, { present: boolean; overtime: number }>>({})
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchLabours() }, [])
  useEffect(() => { fetchAttendance() }, [date, labours])

  const fetchLabours = async () => {
    const res = await fetch('/api/labours')
    setLabours(await res.json())
  }

  const fetchAttendance = async () => {
    if (labours.length === 0) return
    setLoading(true)
    const res = await fetch(`/api/attendance?date=${date}`)
    const data: Attendance[] = await res.json()
    
    const att: Record<string, { present: boolean; overtime: number }> = {}
    labours.forEach(l => { att[l.id] = { present: true, overtime: 0 } })
    data.forEach(a => { att[a.labourId] = { present: a.present, overtime: Number(a.overtime) } })
    setAttendance(att)
    setLoading(false)
  }

  const togglePresent = (labourId: string) => {
    setAttendance(prev => ({
      ...prev,
      [labourId]: { ...prev[labourId], present: !prev[labourId].present }
    }))
  }

  const setOvertime = (labourId: string, ot: number) => {
    setAttendance(prev => ({
      ...prev,
      [labourId]: { ...prev[labourId], overtime: ot }
    }))
  }

  const saveAll = async () => {
    setSaving(true)
    for (const labourId of Object.keys(attendance)) {
      await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, labourId, ...attendance[labourId] })
      })
    }
    setSaving(false)
    alert('Attendance saved!')
  }

  const presentCount = Object.values(attendance).filter(a => a.present).length
  const absentCount = Object.values(attendance).filter(a => !a.present).length

  return (
    <DashboardLayout>
      <div className="max-w-4xl">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">📋 Daily Attendance</h1>

        <div className="flex gap-4 mb-4 items-end">
          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="border rounded px-3 py-2" />
          </div>
          <button onClick={saveAll} disabled={saving} className="bg-teal-600 text-white px-6 py-2 rounded hover:bg-teal-700 disabled:opacity-50">
            {saving ? 'Saving...' : '💾 Save All'}
          </button>
          <div className="bg-green-50 px-3 py-2 rounded text-sm">Present: <strong>{presentCount}</strong></div>
          <div className="bg-red-50 px-3 py-2 rounded text-sm">Absent: <strong>{absentCount}</strong></div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-blue-100">
              <tr>
                <th className="px-4 py-2 text-left">ID</th>
                <th className="px-4 py-2 text-left">Name</th>
                <th className="px-4 py-2 text-center">Present</th>
                <th className="px-4 py-2 text-center">Overtime (hrs)</th>
                <th className="px-4 py-2 text-right">Daily Wage</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : labours.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No labours. Add labours first!</td></tr>
              ) : labours.map((l) => (
                <tr key={l.id} className={`border-t ${attendance[l.id]?.present ? 'bg-green-50' : 'bg-red-50'}`}>
                  <td className="px-4 py-2 font-medium">{l.idNo}</td>
                  <td className="px-4 py-2">{l.name}</td>
                  <td className="px-4 py-2 text-center">
                    <button onClick={() => togglePresent(l.id)} className={`w-8 h-8 rounded-full text-white font-bold ${attendance[l.id]?.present ? 'bg-green-500' : 'bg-red-500'}`}>
                      {attendance[l.id]?.present ? '✓' : '✗'}
                    </button>
                  </td>
                  <td className="px-4 py-2 text-center">
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="8"
                      value={attendance[l.id]?.overtime || 0}
                      onChange={(e) => setOvertime(l.id, parseFloat(e.target.value) || 0)}
                      className="w-16 border rounded px-2 py-1 text-center"
                      disabled={!attendance[l.id]?.present}
                    />
                  </td>
                  <td className="px-4 py-2 text-right">₹{Number(l.dailyWage).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  )
}
