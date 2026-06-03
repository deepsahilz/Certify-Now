'use client'

import { useState } from 'react'
import Sidebar from '@/components/Sidebar'
import { Menu } from 'lucide-react'

export default function AppLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-zinc-100 relative">
      {/* Sidebar (fixed left / drawer on mobile) */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Content (pushed right on desktop) */}
      <div className="flex-1 md:ml-64 flex flex-col min-w-0">
        {/* Mobile Header Bar */}
        <div className="md:hidden flex items-center justify-between bg-white border-b border-zinc-200 px-2 md:px-4 py-3 sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-1.5 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80 rounded-lg cursor-pointer transition-colors"
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>
            <img src="/images/certifynow.png" alt="CertifyNow Logo" className="w-6 h-6 object-contain" />
            <span className="text-base font-bold text-zinc-900 tracking-tight">CertifyNow</span>
          </div>
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          {children}
        </div>
      </div>
    </div>
  )
}
