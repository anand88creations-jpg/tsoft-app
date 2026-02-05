'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface Route {
  id: string
  code: string
  name: string
}

interface Supplier {
  id: string
  idNo: number
  name: string
  place: string | null
  phoneNo: string | null
  category: string
  bankName: string | null
  bankAccNo: string | null
  ifscCode: string | null
  branchName: string | null
  openingBal: number
  frozen: boolean
  active: boolean
  routeId: string
  route: Route
}

const initialFormData = {
  name: '',
  place: '',
  phoneNo: '',
  category: 'Farmer',
  bankName: '',
  bankAccNo: '',
  ifscCode: '',
  branchName: '',
  openingBal: 0,
  routeId: '',
}

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [routes, setRoutes] = useState<Route[]>([])
  const [selectedRoute, setSelectedRoute] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState(initialFormData)

  useEffect(() => {
    fetchRoutes()
  }, [])

  useEffect(() => {
    if (selectedRoute) {
      fetchSuppliers()
    }
  }, [selectedRoute])

  const fetchRoutes = async () => {
    try {
      const res = await fetch('/api/routes')
      const data = await res.json()
      setRoutes(data)
      if (data.length > 0) {
        setSelectedRoute(data[0].id)
      }
    } catch (error) {
      console.error('Failed to fetch routes:', error)
    }
  }

  const fetchSuppliers = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/suppliers?routeId=${selectedRoute}`)
      const data = await res.json()
      setSuppliers(data)
    } catch (error) {
      console.error('Failed to fetch suppliers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const url = editingId ? `/api/suppliers/${editingId}` : '/api/suppliers'
      const method = editingId ? 'PUT' : 'POST'
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          routeId: formData.routeId || selectedRoute,
        })
      })
      
      if (res.ok) {
        fetchSuppliers()
        setShowForm(false)
        setEditingId(null)
        setFormData(initialFormData)
      }
    } catch (error) {
      console.error('Failed to save supplier:', error)
    }
  }

  const handleEdit = (supplier: Supplier) => {
    setFormData({
      name: supplier.name,
      place: supplier.place || '',
      phoneNo: supplier.phoneNo || '',
      category: supplier.category,
      bankName: supplier.bankName || '',
      bankAccNo: supplier.bankAccNo || '',
      ifscCode: supplier.ifscCode || '',
      branchName: supplier.branchName || '',
      openingBal: Number(supplier.openingBal),
      routeId: supplier.routeId,
    })
    setEditingId(supplier.id)
    setShowForm(true)
  }

  const handleFreeze = async (supplier: Supplier) => {
    try {
      await fetch(`/api/suppliers/${supplier.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ frozen: !supplier.frozen })
      })
      fetchSuppliers()
    } catch (error) {
      console.error('Failed to update supplier:', error)
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Supplier Master</h1>
          <button
            onClick={() => {
              setShowForm(true)
              setEditingId(null)
              setFormData({ ...initialFormData, routeId: selectedRoute })
            }}
            className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700"
          >
            + New Supplier
          </button>
        </div>

        {/* Route Filter */}
        <div className="mb-4">
          <label className="mr-2 font-medium">Route:</label>
          <select
            value={selectedRoute}
            onChange={(e) => setSelectedRoute(e.target.value)}
            className="border rounded px-3 py-2 bg-teal-600 text-white"
          >
            {routes.map((route) => (
              <option key={route.id} value={route.id}>
                {route.code} - {route.name}
              </option>
            ))}
          </select>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-[500px] max-h-[90vh] overflow-y-auto">
              <h2 className="text-lg font-semibold mb-4 text-red-700 underline">
                {editingId ? 'Edit Supplier' : 'SUPPLIER DETAILS'}
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Route</label>
                    <select
                      value={formData.routeId || selectedRoute}
                      onChange={(e) => setFormData({ ...formData, routeId: e.target.value })}
                      className="w-full border rounded px-3 py-2"
                      required
                    >
                      {routes.map((route) => (
                        <option key={route.id} value={route.id}>{route.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full border rounded px-3 py-2"
                    >
                      <option value="Farmer">Farmer</option>
                      <option value="Agent">Agent</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1">Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full border rounded px-3 py-2"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Place</label>
                    <input
                      type="text"
                      value={formData.place}
                      onChange={(e) => setFormData({ ...formData, place: e.target.value })}
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone No</label>
                    <input
                      type="text"
                      value={formData.phoneNo}
                      onChange={(e) => setFormData({ ...formData, phoneNo: e.target.value })}
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Bank</label>
                    <input
                      type="text"
                      value={formData.bankName}
                      onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Bank Acc No</label>
                    <input
                      type="text"
                      value={formData.bankAccNo}
                      onChange={(e) => setFormData({ ...formData, bankAccNo: e.target.value })}
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">IFSC Code</label>
                    <input
                      type="text"
                      value={formData.ifscCode}
                      onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value })}
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Branch Name</label>
                    <input
                      type="text"
                      value={formData.branchName}
                      onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Opening Bal</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.openingBal}
                      onChange={(e) => setFormData({ ...formData, openingBal: parseFloat(e.target.value) || 0 })}
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>
                </div>
                <div className="flex gap-2 mt-6">
                  <button
                    type="submit"
                    className="flex-1 bg-teal-600 text-white py-2 rounded hover:bg-teal-700"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 bg-gray-200 py-2 rounded hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Suppliers Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-blue-100">
              <tr>
                <th className="px-3 py-2 text-left font-semibold">IdNo</th>
                <th className="px-3 py-2 text-left font-semibold">Name</th>
                <th className="px-3 py-2 text-left font-semibold">Place</th>
                <th className="px-3 py-2 text-left font-semibold">Phone No.</th>
                <th className="px-3 py-2 text-left font-semibold">Status</th>
                <th className="px-3 py-2 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : suppliers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    No suppliers found. Add your first supplier!
                  </td>
                </tr>
              ) : (
                suppliers.map((supplier) => (
                  <tr key={supplier.id} className={`border-t hover:bg-gray-50 ${supplier.frozen ? 'bg-red-50' : ''}`}>
                    <td className="px-3 py-2 font-medium">{supplier.idNo}</td>
                    <td className="px-3 py-2">{supplier.name}</td>
                    <td className="px-3 py-2">{supplier.place || '-'}</td>
                    <td className="px-3 py-2">{supplier.phoneNo || '-'}</td>
                    <td className="px-3 py-2">
                      <span className={`px-2 py-1 rounded text-xs ${
                        supplier.frozen ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {supplier.frozen ? 'Frozen' : 'Active'}
                      </span>
                    </td>
                    <td className="px-3 py-2 space-x-2">
                      <button
                        onClick={() => handleEdit(supplier)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleFreeze(supplier)}
                        className={supplier.frozen ? 'text-green-600 hover:text-green-800' : 'text-red-600 hover:text-red-800'}
                      >
                        {supplier.frozen ? 'Unfreeze' : 'Freeze'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Quick Actions */}
        <div className="mt-4 flex gap-2">
          <button className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">
            🏦 Bank Details
          </button>
          <button className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">
            🖨️ Print
          </button>
        </div>
      </div>
    </DashboardLayout>
  )
}
