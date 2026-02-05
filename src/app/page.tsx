'use client'

import DashboardLayout from '@/components/DashboardLayout'
import Link from 'next/link'
import { useState, useEffect } from 'react'

interface DashboardData {
  today: { collection: number; suppliers: number; advances: number; sales: number }
  totals: { suppliers: number; factories: number; labours: number }
}

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null)

  useEffect(() => {
    fetch('/api/dashboard').then(r => r.json()).then(setData)
  }, [])

  return (
    <DashboardLayout>
      <div className="max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">🍃 Tsoft Dashboard</h1>
        <p className="text-gray-600 mb-8">Bought Leaf Management System - RK Farms</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link href="/purchase/collection" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="text-3xl mb-2">📥</div>
            <h2 className="text-lg font-semibold">Daily Collection</h2>
            <p className="text-sm text-gray-500">Enter today&apos;s leaf collection</p>
          </Link>
          
          <Link href="/masters/suppliers" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="text-3xl mb-2">👥</div>
            <h2 className="text-lg font-semibold">Suppliers</h2>
            <p className="text-sm text-gray-500">Manage supplier details</p>
          </Link>
          
          <Link href="/purchase/arrears-advance" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="text-3xl mb-2">💰</div>
            <h2 className="text-lg font-semibold">Arrears & Advance</h2>
            <p className="text-sm text-gray-500">Track payments and dues</p>
          </Link>
          
          <Link href="/sales/factory-sales" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="text-3xl mb-2">🏭</div>
            <h2 className="text-lg font-semibold">Factory Sales</h2>
            <p className="text-sm text-gray-500">Record sales to factories</p>
          </Link>
          
          <Link href="/reports/summary" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="text-3xl mb-2">📊</div>
            <h2 className="text-lg font-semibold">Reports</h2>
            <p className="text-sm text-gray-500">View summary reports</p>
          </Link>
          
          <Link href="/masters/purchase-rate" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="text-3xl mb-2">💵</div>
            <h2 className="text-lg font-semibold">Rates</h2>
            <p className="text-sm text-gray-500">Set purchase rates</p>
          </Link>
        </div>
        
        {/* Today's Stats */}
        <div className="mt-8 bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Today&apos;s Overview</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 rounded">
              <p className="text-2xl font-bold text-green-600">{data?.today.collection.toFixed(1) || 0} kg</p>
              <p className="text-sm text-gray-500">Collection</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded">
              <p className="text-2xl font-bold text-blue-600">{data?.today.suppliers || 0}</p>
              <p className="text-sm text-gray-500">Suppliers</p>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded">
              <p className="text-2xl font-bold text-orange-600">₹{data?.today.advances.toLocaleString() || 0}</p>
              <p className="text-sm text-gray-500">Advances</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded">
              <p className="text-2xl font-bold text-purple-600">{data?.today.sales.toFixed(1) || 0} kg</p>
              <p className="text-sm text-gray-500">Sales</p>
            </div>
          </div>
        </div>

        {/* Master Data Summary */}
        <div className="mt-4 bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Master Data</h2>
          <div className="grid grid-cols-3 gap-4">
            <Link href="/masters/suppliers" className="text-center p-4 bg-gray-50 rounded hover:bg-gray-100">
              <p className="text-2xl font-bold text-gray-700">{data?.totals.suppliers || 0}</p>
              <p className="text-sm text-gray-500">Suppliers</p>
            </Link>
            <Link href="/masters/factories" className="text-center p-4 bg-gray-50 rounded hover:bg-gray-100">
              <p className="text-2xl font-bold text-gray-700">{data?.totals.factories || 0}</p>
              <p className="text-sm text-gray-500">Factories</p>
            </Link>
            <Link href="/masters/labours" className="text-center p-4 bg-gray-50 rounded hover:bg-gray-100">
              <p className="text-2xl font-bold text-gray-700">{data?.totals.labours || 0}</p>
              <p className="text-sm text-gray-500">Labours</p>
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
