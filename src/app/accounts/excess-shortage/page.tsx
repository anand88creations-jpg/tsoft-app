'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface ExcessShortageData {
  date: string
  supplierCollection: number
  factorySale: number
  difference: number
  cumulative: number
}

export default function ExcessShortagePage() {
  const [data, setData] = useState<ExcessShortageData[]>([])
  const [loading, setLoading] = useState(false)
  const [viewMode, setViewMode] = useState<'date' | 'month' | 'year'>('month')
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  useEffect(() => {
    loadData()
  }, [viewMode, selectedMonth, selectedYear])

  const loadData = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        viewMode,
        month: selectedMonth.toString(),
        year: selectedYear.toString()
      })
      const res = await fetch(`/api/accounts/excess-shortage?${params}`)
      const result = await res.json()
      setData(result.data || [])
    } catch (error) {
      console.error('Failed to load data:', error)
    }
    setLoading(false)
  }

  const totals = data.reduce((t, d) => ({
    collection: t.collection + d.supplierCollection,
    sale: t.sale + d.factorySale,
  }), { collection: 0, sale: 0 })

  return (
    <DashboardLayout>
      <div className="max-w-6xl">
        <h1 className="text-2xl font-bold mb-6">📊 Excess / Shortage Report</h1>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('date')}
                className={`px-4 py-2 rounded ${viewMode === 'date' ? 'bg-teal-600 text-white' : 'bg-gray-200'}`}
              >
                Date-wise
              </button>
              <button
                onClick={() => setViewMode('month')}
                className={`px-4 py-2 rounded ${viewMode === 'month' ? 'bg-teal-600 text-white' : 'bg-gray-200'}`}
              >
                Month-wise
              </button>
              <button
                onClick={() => setViewMode('year')}
                className={`px-4 py-2 rounded ${viewMode === 'year' ? 'bg-teal-600 text-white' : 'bg-gray-200'}`}
              >
                Year-wise
              </button>
            </div>
            
            {viewMode !== 'year' && (
              <select
                value={selectedMonth}
                onChange={e => setSelectedMonth(parseInt(e.target.value))}
                className="border rounded px-3 py-2"
              >
                {[...Array(12)].map((_, i) => (
                  <option key={i} value={i + 1}>
                    {new Date(2000, i).toLocaleString('default', { month: 'long' })}
                  </option>
                ))}
              </select>
            )}
            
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
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Total Collection (Suppliers)</p>
            <p className="text-2xl font-bold text-blue-600">{totals.collection.toFixed(1)} kg</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Total Sales (Factory)</p>
            <p className="text-2xl font-bold text-purple-600">{totals.sale.toFixed(1)} kg</p>
          </div>
          <div className={`p-4 rounded-lg ${totals.collection - totals.sale >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
            <p className="text-sm text-gray-600">Net Excess/Shortage</p>
            <p className={`text-2xl font-bold ${totals.collection - totals.sale >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {(totals.collection - totals.sale).toFixed(1)} kg
              <span className="text-sm ml-2">
                {totals.collection - totals.sale >= 0 ? '(Excess)' : '(Shortage)'}
              </span>
            </p>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-teal-600 text-white">
              <tr>
                <th className="px-4 py-3 text-left">
                  {viewMode === 'date' ? 'Date' : viewMode === 'month' ? 'Month' : 'Year'}
                </th>
                <th className="px-4 py-3 text-right">Supplier Collection (kg)</th>
                <th className="px-4 py-3 text-right">Factory Sale (kg)</th>
                <th className="px-4 py-3 text-right">Difference</th>
                <th className="px-4 py-3 text-right">Cumulative</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-8">Loading...</td></tr>
              ) : data.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-8 text-gray-500">No data found</td></tr>
              ) : (
                data.map((row, i) => (
                  <tr key={i} className={`border-b hover:bg-gray-50 ${row.difference < 0 ? 'bg-red-50' : ''}`}>
                    <td className="px-4 py-2 font-medium">{row.date}</td>
                    <td className="px-4 py-2 text-right">{row.supplierCollection.toFixed(1)}</td>
                    <td className="px-4 py-2 text-right">{row.factorySale.toFixed(1)}</td>
                    <td className={`px-4 py-2 text-right font-semibold ${row.difference >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {row.difference >= 0 ? '+' : ''}{row.difference.toFixed(1)}
                    </td>
                    <td className={`px-4 py-2 text-right ${row.cumulative >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {row.cumulative.toFixed(1)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Info */}
        <div className="mt-6 bg-yellow-50 p-4 rounded-lg">
          <h3 className="font-semibold text-yellow-800 mb-2">ℹ️ Understanding Excess/Shortage</h3>
          <ul className="text-sm text-yellow-700 space-y-1">
            <li>• <strong>Excess (Positive):</strong> More leaves collected from suppliers than sold to factory</li>
            <li>• <strong>Shortage (Negative):</strong> More sold to factory than collected (check wastage/theft)</li>
            <li>• <strong>Cumulative:</strong> Running total of excess/shortage over time</li>
          </ul>
        </div>
      </div>
    </DashboardLayout>
  )
}
