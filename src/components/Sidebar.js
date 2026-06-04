'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  PenTool,
  Mail,
  Settings,
  LogOut,
  FileCheck,
  Library
} from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

const groups = [
  {
    label: 'Overview',
    items: [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { name: 'Issued Certificates', href: '/issued-docs', icon: FileCheck },
      { name: 'Event Templates', href: '/event-templates', icon: Library },
    ]
  },
  {
    label: 'Graphic assets',
    items: [
      { name: 'Design Templates', href: '/design-templates', icon: PenTool },
      { name: 'Email Templates', href: '/email-templates', icon: Mail },
    ]
  },
  {
    label: 'System',
    items: [
      { name: 'Settings', href: '/settings', icon: Settings },
    ]
  }
]

export default function Sidebar({ isOpen, onClose }) {
  const pathname = usePathname()
  const [userEmail, setUserEmail] = useState('')

  const handleLogout = async (e) => {
    e.preventDefault()
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
      window.location.href = '/login'
    } catch (error) {
      console.error('Logout error:', error)
      window.location.href = '/login'
    }
  }

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUserEmail(user.email)
      }
    })
  }, [])

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }

    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  return (
    <>
      {/* Backdrop overlay for mobile drawer */}
      {isOpen && (
        <div
          onClick={onClose}
          className="md:hidden fixed inset-0 z-40 bg-zinc-950/40 backdrop-blur-sm animate-in fade-in duration-200"
        />
      )}

      {/* Sidebar container */}
      <div className={`w-64 h-screen border-r border-zinc-200 bg-white md:bg-zinc-50/50 flex flex-col p-4 fixed left-0 top-0 z-50 transition-transform duration-300 md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
        <div className="mb-8 px-3 flex items-center gap-2">
          <img src="/images/certifynow.png" alt="CertifyNow Logo" className="w-6 h-6 object-contain" />
          <h1 className="text-lg font-display font-bold text-zinc-900 -mb-[3px] tracking-tight">CertifyNow</h1>
        </div>

        <nav className="flex-1 space-y-8 overflow-y-auto">
          {groups.map((group) => (
            <div key={group.label}>
              {group.label !== 'Overview' && (
                <h2 className="px-3 text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-3">
                  {group.label}
                </h2>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
                  const Icon = item.icon

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={onClose}
                      className={`flex items-center border gap-2 px-3 py-2 text-sm tracking-tight transition-colors ${isActive
                        ? 'bg-brand-50 border-brand-200 text-brand-700 font-bold rounded-lg'
                        : 'border-transparent text-zinc-700 hover:text-zinc-900 rounded-lg'
                        }`}
                    >
                      <Icon
                        size={16}
                        strokeWidth={2}
                        className={isActive ? 'text-brand-600' : 'text-zinc-700'}
                      />
                      {item.name}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="mt-auto border-t border-zinc-200 pt-4 flex items-center justify-between gap-2.5">
          {userEmail ? (
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <div className="w-7 h-7 rounded-full bg-brand-600 text-white flex items-center justify-center text-[10px] font-bold uppercase shrink-0">
                {userEmail.slice(0, 2)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] text-zinc-700 font-semibold truncate leading-none" title={userEmail}>
                  {userEmail}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex-1" />
          )}
          <form onSubmit={handleLogout} className="shrink-0">
            <button
              type="submit"
              className="w-8 h-8 flex items-center justify-center rounded-lg text-zinc-400 hover:text-red-650 hover:text-red-650 hover:bg-red-50 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut size={16} strokeWidth={2} />
            </button>
          </form>
        </div>
      </div>
    </>
  )
}
