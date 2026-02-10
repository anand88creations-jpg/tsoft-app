'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface MonthLock {
  id: string
  month: number
  year: number
  locked: boolean
  lockedAt: string | null
  lockedBy: string | null
}

export default function MonthLockPage() {
  const [locks, setLocks] = useState<MonthLock[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  useEffect(() => {
    loadLocks()
  }, [])

  const loadLocks = async () => {
    try {
      const res = await fetch('/api/accounts/month-lock')
      const data = await res.json()
      setLocks(data)
    } catch (error) {
      console.error('Failed to load locks:', error)
    }
    setLoading(false)
  }

  const isLocked = (month: number, year: number) => {
    return locks.some(l => l.month === month && l.year === year && l.locked)
  }

  const prepareMonth = async () => {
    if (isLocked(selectedMonth, selectedYear)) {
      alert('This month is already locked!')
      return
    }

    if (!confirm(`Are you sure you want to prepare and lock accounts for ${selectedMonth}/${selectedYear}?\n\nThis will:\n- Calculate all settlements\n- Generate arrears\n- Lock entries for this month`)) {
      return
    }

    try {
      const res = await fetch('/api/accounts/month-lock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month: selectedMonth, year: selectedYear, action: 'lock' })
      })

      if (res.ok) {
        alert('Month-end accounts prepared and locked successfully!')
        loadLocks()
      } else {
        const data = await res.json()
        alert('Error: ' + data.error)
      }
    } catch (error) {
      alert('Failed to lock month')
    }
  }

  const unlockMonth = async (month: number, year: number) => {
    if (!confirm(`Unlock ${month}/${year}? This will allow editing of entries.`)) return

    try {
      const res = await fetch('/api/accounts/month-lock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month, year, action: 'unlock' })
      })

      if (res.ok) {
        alert('Month unlocked!')
        loadLocks()
      }
    } catch (error) {
      alert('Failed to unlock')
    }
  }

  const monthName = (m: number) => new Date(2000, m - 1).toLocaleString('default', { month: 'long' })

  return (
    <DashboardLayout>
      <div className="max-w-4xl">
        <h1 className="text-2xl font-bold mb-6">🔒 Account Prepare / Month-End Lock</h1>

        {/* Prepare New Month */}
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h2 className="font-semibold mb-4">Prepare Month-End Accounts</h2>
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Month</label>
              <select
                value={selectedMonth}
                onChange={e => setSelectedMonth(parseInt(e.target.value))}
                className="border rounded px-3 py-2"
              >
                {[...Array(12)].map((_, i) => (
                  <option key={i} value={i + 1}>{monthName(i + 1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Year</label>
              <select
                value={selectedYear}
                onChange={e => setSelectedYear(parseInt(e.target.value))}
                className="border rounded px-3 py-2"
              >
                {[2024, 2025, 2026, 2027].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <button
              onClick={prepareMonth}
              disabled={isLocked(selectedMonth, selectedYear)}
              className={`px-6 py-2 rounded font-semibold ${
                isLocked(selectedMonth, selectedYear)
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-teal-600 text-white hover:bg-teal-700'
              }`}
            >
              {isLocked(selectedMonth, selectedYear) ? '🔒 Already Locked' : '📋 Prepare & Lock'}
            </button>
          </div>
          {isLocked(selectedMonth, selectedYear) && (
            <p className="mt-2 text-sm text-orange-600">
              ⚠️ This month is already locked. Select a different month or unlock first.
            </p>
          )}
        </div>

        {/* Lock History */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b">
            <h2 className="font-semibold">Lock History</h2>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left">Month/Year</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Locked At</th>
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="text-center py-8">Loading...</td></tr>
              ) : locks.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-8 text-gray-500">No locks found</td></tr>
              ) : (
                locks.map(lock => (
                  <tr key={lock.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3">{monthName(lock.month)} {lock.year}</td>
                    <td className="px-4 py-3">
                      {lock.locked ? (
                        <span className="text-green-600 font-semibold">🔒 Locked</span>
                      ) : (
                        <span className="text-orange-600">🔓 Unlocked</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {lock.lockedAt ? new Date(lock.lockedAt).toLocaleString() : '-'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {lock.locked && (
                        <button
                          onClick={() => unlockMonth(lock.month, lock.year)}
                          className="text-red-600 hover:underline text-sm"
                        >
                          Unlock
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Info */}
        <div className="mt-6 bg-blue-50 p-4 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">ℹ️ How it works</h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• <strong>Prepare & Lock</strong> calculates all settlements and generates arrears for the month</li>
            <li>• Once locked, collection entries for that month cannot be edited</li>
            <li>• Unlock is available for corrections (admin only)</li>
            <li>• Always run month-end before starting the new month</li>
          </ul>
        </div>
      </div>
    </DashboardLayout>
  )
}
