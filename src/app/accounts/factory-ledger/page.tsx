'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface Factory {
  id: string
  name: string
  code: string
}

interface LedgerEntry {
  date: string
  description: string
  debit: number
  credit: number
  balance: number
}

export default function FactoryLedger() {
  const [factories, setFactories] = useState<Factory[]>([])
  const [selectedFactory, setSelectedFactory] = useState<Factory | null>(null)
  const [ledger, setLedger] = useState<LedgerEntry[]>([])
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [viewMode, setViewMode] = useState<'month' | 'year'>('month')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('/api/factories').then(r => r.json()).then(setFactories)
  }, [])

  const loadLedger = async (factoryId: string) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        factoryId,
        month: selectedMonth.toString(),
        year: selectedYear.toString(),
        viewMode
      })
      const res = await fetch(`/api/accounts/factory-ledger?${params}`)
      const data = await res.json()
      setLedger(data.entries || [])
    } catch (error) {
      console.error('Failed to load ledger:', error)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (selectedFactory) {
      loadLedger(selectedFactory.id)
    }
  }, [selectedMonth, selectedYear, viewMode, selectedFactory])

  const totalDebit = ledger.reduce((s, e) => s + e.debit, 0)
  const totalCredit = ledger.reduce((s, e) => s + e.credit, 0)

  return (
    <DashboardLayout>
      <div className="max-w-6xl">
        <h1 className="text-2xl font-bold mb-6">🏭 Factory Ledger</h1>

        {/* Factory Selection */}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <h2 className="font-semibold mb-3">Select Factory</h2>
          <div className="flex flex-wrap gap-2">
            {factories.map(f => (
              <button
                key={f.id}
                onClick={() => setSelectedFactory(f)}
                className={`px-4 py-2 rounded ${
                  selectedFactory?.id === f.id 
                    ? 'bg-teal-600 text-white' 
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                {f.code} - {f.name}
              </button>
            ))}
          </div>
        </div>

        {/* Period Selection */}
        {selectedFactory && (
          <div className="bg-white p-4 rounded-lg shadow mb-6">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex gap-2">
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
              
              {viewMode === 'month' && (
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
        )}

        {/* Ledger Table */}
        {selectedFactory && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="p-4 bg-blue-50 border-b">
              <h3 className="font-bold">{selectedFactory.code} - {selectedFactory.name}</h3>
            </div>
            <table className="w-full">
              <thead className="bg-teal-600 text-white">
                <tr>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Description</th>
                  <th className="px-4 py-3 text-right">Debit (Received)</th>
                  <th className="px-4 py-3 text-right">Credit (Sold)</th>
                  <th className="px-4 py-3 text-right">Balance</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} className="text-center py-8">Loading...</td></tr>
                ) : ledger.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-8 text-gray-500">No entries found</td></tr>
                ) : (
                  ledger.map((entry, i) => (
                    <tr key={i} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-2">{entry.date}</td>
                      <td className="px-4 py-2">{entry.description}</td>
                      <td className="px-4 py-2 text-right text-green-600">
                        {entry.debit > 0 ? `₹${entry.debit.toLocaleString()}` : ''}
                      </td>
                      <td className="px-4 py-2 text-right text-red-600">
                        {entry.credit > 0 ? `₹${entry.credit.toLocaleString()}` : ''}
                      </td>
                      <td className={`px-4 py-2 text-right font-semibold ${entry.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ₹{entry.balance.toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {ledger.length > 0 && (
                <tfoot className="bg-gray-100 font-semibold">
                  <tr>
                    <td colSpan={2} className="px-4 py-3">Total</td>
                    <td className="px-4 py-3 text-right text-green-600">₹{totalDebit.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-red-600">₹{totalCredit.toLocaleString()}</td>
                    <td className={`px-4 py-3 text-right ${(totalDebit - totalCredit) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      ₹{(totalDebit - totalCredit).toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
