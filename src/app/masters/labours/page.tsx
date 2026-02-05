'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface Labour { id: string; idNo: number; name: string; phone: string | null; address: string | null; dailyWage: number }

const initialForm = { name: '', phone: '', address: '', dailyWage: 500 }

export default function LaboursPage() {
  const [labours, setLabours] = useState<Labour[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState(initialForm)

  useEffect(() => { fetchLabours() }, [])

  const fetchLabours = async () => {
    setLoading(true)
    const res = await fetch('/api/labours')
    setLabours(await res.json())
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const url = editingId ? `/api/labours/${editingId}` : '/api/labours'
    await fetch(url, {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    })
    fetchLabours()
    setShowForm(false)
    setEditingId(null)
    setFormData(initialForm)
  }

  const handleEdit = (l: Labour) => {
    setFormData({ name: l.name, phone: l.phone || '', address: l.address || '', dailyWage: Number(l.dailyWage) })
    setEditingId(l.id)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Delete this labour?')) {
      await fetch(`/api/labours/${id}`, { method: 'DELETE' })
      fetchLabours()
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">👷 Labour Master</h1>
          <button onClick={() => { setShowForm(true); setEditingId(null); setFormData(initialForm) }} className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700">+ New Labour</button>
        </div>

        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-[400px]">
              <h2 className="text-lg font-semibold mb-4 text-red-700 underline">{editingId ? 'Edit Labour' : 'NEW LABOUR'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name *</label>
                  <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full border rounded px-3 py-2" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone</label>
                    <input type="text" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full border rounded px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Daily Wage (₹)</label>
                    <input type="number" value={formData.dailyWage} onChange={(e) => setFormData({ ...formData, dailyWage: parseFloat(e.target.value) || 0 })} className="w-full border rounded px-3 py-2" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Address</label>
                  <input type="text" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className="w-full border rounded px-3 py-2" />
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
                <th className="px-4 py-2 text-left">ID</th>
                <th className="px-4 py-2 text-left">Name</th>
                <th className="px-4 py-2 text-left">Phone</th>
                <th className="px-4 py-2 text-right">Daily Wage</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : labours.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No labours. Add your first one!</td></tr>
              ) : labours.map((l) => (
                <tr key={l.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2 font-medium">{l.idNo}</td>
                  <td className="px-4 py-2">{l.name}</td>
                  <td className="px-4 py-2">{l.phone || '-'}</td>
                  <td className="px-4 py-2 text-right">₹{Number(l.dailyWage).toLocaleString()}</td>
                  <td className="px-4 py-2 space-x-2">
                    <button onClick={() => handleEdit(l)} className="text-blue-600 hover:text-blue-800">Edit</button>
                    <button onClick={() => handleDelete(l.id)} className="text-red-600 hover:text-red-800">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  )
}
