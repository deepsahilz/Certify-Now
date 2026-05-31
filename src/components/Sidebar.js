'use client'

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

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="w-64 h-screen border-r border-zinc-200 bg-zinc-50/50 flex flex-col p-4 fixed left-0 top-0">
      <div className="mb-8 px-3">
        <h1 className="text-xl font-bold text-zinc-900 tracking-tight">CertifyNow</h1>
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

      <div className="mt-auto border-t border-zinc-200 pt-4">
        <form action="/auth/logout" method="POST" className="w-full">
          <button
            type="submit"
            className="flex w-full items-center gap-3 px-3 py-2 text-sm text-zinc-700 font-medium hover:text-zinc-900 rounded-lg transition-colors"
          >
            <LogOut size={20} strokeWidth={2} className="text-zinc-500" />
            Sign Out
          </button>
        </form>
      </div>
    </div>
  )
}
