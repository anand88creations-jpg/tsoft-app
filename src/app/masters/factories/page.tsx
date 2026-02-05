'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useState, useEffect } from 'react'

interface Factory {
  id: string
  idNo: number
  name: string
  phone1: string | null
  phone2: string | null
}

const initialForm = { name: '', phone1: '', phone2: '' }

export default function FactoriesPage() {
  const [factories, setFactories] = useState<Factory[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState(initialForm)

  useEffect(() => { fetchFactories() }, [])

  const fetchFactories = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/factories')
      setFactories(await res.json())
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const url = editingId ? `/api/factories/${editingId}` : '/api/factories'
    const res = await fetch(url, {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    })
    if (res.ok) {
      fetchFactories()
      setShowForm(false)
      setEditingId(null)
      setFormData(initialForm)
    }
  }

  const handleEdit = (f: Factory) => {
    setFormData({ name: f.name, phone1: f.phone1 || '', phone2: f.phone2 || '' })
    setEditingId(f.id)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Delete this factory?')) {
      await fetch(`/api/factories/${id}`, { method: 'DELETE' })
      fetchFactories()
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">🏭 Factory Master</h1>
          <button
            onClick={() => { setShowForm(true); setEditingId(null); setFormData(initialForm) }}
            className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700"
          >
            + New Factory
          </button>
        </div>

        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-[400px]">
              <h2 className="text-lg font-semibold mb-4 text-red-700 underline">
                {editingId ? 'Edit Factory' : 'NEW FACTORY'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full border rounded px-3 py-2"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone 1</label>
                    <input
                      type="text"
                      value={formData.phone1}
                      onChange={(e) => setFormData({ ...formData, phone1: e.target.value })}
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone 2</label>
                    <input
                      type="text"
                      value={formData.phone2}
                      onChange={(e) => setFormData({ ...formData, phone2: e.target.value })}
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>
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
                <th className="px-4 py-2 text-left font-semibold">ID</th>
                <th className="px-4 py-2 text-left font-semibold">Name</th>
                <th className="px-4 py-2 text-left font-semibold">Phone 1</th>
                <th className="px-4 py-2 text-left font-semibold">Phone 2</th>
                <th className="px-4 py-2 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : factories.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No factories. Add your first one!</td></tr>
              ) : factories.map((f) => (
                <tr key={f.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2 font-medium">{f.idNo}</td>
                  <td className="px-4 py-2">{f.name}</td>
                  <td className="px-4 py-2">{f.phone1 || '-'}</td>
                  <td className="px-4 py-2">{f.phone2 || '-'}</td>
                  <td className="px-4 py-2 space-x-2">
                    <button onClick={() => handleEdit(f)} className="text-blue-600 hover:text-blue-800">Edit</button>
                    <button onClick={() => handleDelete(f.id)} className="text-red-600 hover:text-red-800">Delete</button>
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
