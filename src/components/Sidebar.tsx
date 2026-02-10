'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const menuItems = [
  {
    title: 'PURCHASE',
    items: [
      { name: 'Collection & Payment', href: '/purchase/collection' },
      { name: 'Arrears Advance', href: '/purchase/arrears-advance' },
      { name: 'Additional Rate', href: '/purchase/additional-rate' },
      { name: 'Settlement Bill', href: '/purchase/settlement' },
      { name: 'Arrears Payment', href: '/purchase/arrears-payment' },
      { name: 'Collection Report', href: '/reports/collection' },
      { name: 'Arrears Summary', href: '/reports/arrears-summary' },
    ]
  },
  {
    title: 'SALES',
    items: [
      { name: 'Factory Sales & Advance', href: '/sales/factory-sales' },
      { name: 'Settlement Bill', href: '/sales/settlement' },
      { name: 'Sales Report', href: '/reports/sales' },
      { name: 'Factory Abstract', href: '/reports/factory-abstract' },
    ]
  },
  {
    title: 'ACCOUNTS',
    items: [
      { name: 'Supplier Ledger', href: '/accounts/supplier-ledger' },
      { name: 'Factory Ledger', href: '/accounts/factory-ledger' },
      { name: 'Month-End Lock', href: '/accounts/month-lock' },
      { name: 'Excess/Shortage', href: '/accounts/excess-shortage' },
    ]
  },
  {
    title: 'MASTERS',
    items: [
      { name: 'Collection Route', href: '/masters/routes' },
      { name: 'Supplier Details', href: '/masters/suppliers' },
      { name: 'Factory Master', href: '/masters/factories' },
      { name: 'Purchase Rate', href: '/masters/purchase-rate' },
      { name: 'Factory Rate', href: '/masters/factory-rate' },
      { name: 'Users', href: '/masters/users' },
    ]
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const [openMenus, setOpenMenus] = useState<string[]>(['PURCHASE', 'MASTERS'])

  const toggleMenu = (title: string) => {
    setOpenMenus(prev => 
      prev.includes(title) 
        ? prev.filter(m => m !== title)
        : [...prev, title]
    )
  }

  return (
    <div className="w-64 bg-teal-700 min-h-screen text-white">
      <div className="p-4 border-b border-teal-600">
        <h1 className="text-xl font-bold">🍃 Tsoft</h1>
        <p className="text-xs text-teal-200">Bought Leaf Management</p>
      </div>
      
      <nav className="p-2">
        {menuItems.map((menu) => (
          <div key={menu.title} className="mb-2">
            <button
              onClick={() => toggleMenu(menu.title)}
              className="w-full flex items-center justify-between px-3 py-2 text-sm font-semibold bg-teal-800 rounded hover:bg-teal-600"
            >
              {menu.title}
              <span>{openMenus.includes(menu.title) ? '▼' : '▶'}</span>
            </button>
            
            {openMenus.includes(menu.title) && (
              <div className="ml-2 mt-1 space-y-1">
                {menu.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block px-3 py-1.5 text-sm rounded ${
                      pathname === item.href
                        ? 'bg-teal-500 text-white'
                        : 'text-teal-100 hover:bg-teal-600'
                    }`}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
    </div>
  )
}
