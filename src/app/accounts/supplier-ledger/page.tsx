'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface Supplier {
  id: string
  idNo: number
  name: string
  place: string | null
  route: { name: string }
}

interface LedgerEntry {
  date: string
  description: string
  debit: number
  credit: number
  balance: number
}

export default function SupplierLedger() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null)
  const [searchId, setSearchId] = useState('')
  const [searchName, setSearchName] = useState('')
  const [ledger, setLedger] = useState<LedgerEntry[]>([])
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [viewMode, setViewMode] = useState<'month' | 'year'>('month')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('/api/suppliers').then(r => r.json()).then(setSuppliers)
  }, [])

  const searchById = () => {
    if (!searchId) return
    const found = suppliers.find(s => s.idNo === parseInt(searchId))
    if (found) {
      setSelectedSupplier(found)
      loadLedger(found.id)
    } else {
      alert('Supplier not found with ID: ' + searchId)
    }
  }

  const searchByName = () => {
    if (!searchName) return
    const found = suppliers.find(s => 
      s.name.toLowerCase().includes(searchName.toLowerCase())
    )
    if (found) {
      setSelectedSupplier(found)
      loadLedger(found.id)
    } else {
      alert('Supplier not found: ' + searchName)
    }
  }

  const loadLedger = async (supplierId: string) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        supplierId,
        month: selectedMonth.toString(),
        year: selectedYear.toString(),
        viewMode
      })
      const res = await fetch(`/api/accounts/supplier-ledger?${params}`)
      const data = await res.json()
      setLedger(data.entries || [])
    } catch (error) {
      console.error('Failed to load ledger:', error)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (selectedSupplier) {
      loadLedger(selectedSupplier.id)
    }
  }, [selectedMonth, selectedYear, viewMode])

  const totalDebit = ledger.reduce((s, e) => s + e.debit, 0)
  const totalCredit = ledger.reduce((s, e) => s + e.credit, 0)

  return (
    <DashboardLayout>
      <div className="max-w-6xl">
        <h1 className="text-2xl font-bold mb-6">📒 Supplier Ledger</h1>

        {/* Search Section */}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <h2 className="font-semibold mb-3">Search Supplier</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Enter ID Number"
                value={searchId}
                onChange={e => setSearchId(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && searchById()}
                className="flex-1 border rounded px-3 py-2"
              />
              <button onClick={searchById} className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700">
                Search by ID
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter Name"
                value={searchName}
                onChange={e => setSearchName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && searchByName()}
                className="flex-1 border rounded px-3 py-2"
              />
              <button onClick={searchByName} className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700">
                Search by Name
              </button>
            </div>
          </div>
        </div>

        {/* Selected Supplier Info */}
        {selectedSupplier && (
          <div className="bg-blue-50 p-4 rounded-lg mb-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg">
                  {selectedSupplier.idNo}. {selectedSupplier.name}
                </h3>
                <p className="text-sm text-gray-600">
                  {selectedSupplier.place} | Route: {selectedSupplier.route?.name}
                </p>
              </div>
              <button 
                onClick={() => setSelectedSupplier(null)} 
                className="text-red-600 hover:underline"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* Period Selection */}
        {selectedSupplier && (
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
        {selectedSupplier && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-teal-600 text-white">
                <tr>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Description</th>
                  <th className="px-4 py-3 text-right">Debit</th>
                  <th className="px-4 py-3 text-right">Credit</th>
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
                      <td className="px-4 py-2 text-right text-red-600">
                        {entry.debit > 0 ? `₹${entry.debit.toLocaleString()}` : ''}
                      </td>
                      <td className="px-4 py-2 text-right text-green-600">
                        {entry.credit > 0 ? `₹${entry.credit.toLocaleString()}` : ''}
                      </td>
                      <td className="px-4 py-2 text-right font-semibold">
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
                    <td className="px-4 py-3 text-right text-red-600">₹{totalDebit.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-green-600">₹{totalCredit.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right">₹{(totalCredit - totalDebit).toLocaleString()}</td>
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
