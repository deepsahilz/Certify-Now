import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { logout } from '@/app/(auth)/actions'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-zinc-100">
      <nav className="border-b border-zinc-200 bg-white px-8 py-4 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-8">
          <h1 className="text-xl font-semibold text-zinc-900 tracking-tight">CertifyNow</h1>
          <div className="hidden md:flex gap-6">
            <span className="text-sm font-medium text-zinc-900">Dashboard</span>
            <span className="text-sm text-zinc-500 hover:text-zinc-900 cursor-pointer transition-colors">Templates</span>
            <span className="text-sm text-zinc-500 hover:text-zinc-900 cursor-pointer transition-colors">Certificates</span>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <span className="hidden sm:inline text-xs text-zinc-400 font-medium uppercase tracking-wider">{user.email}</span>
          <form action={logout}>
            <button className="text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors">
              Sign Out
            </button>
          </form>
        </div>
      </nav>

      <main className="p-10 max-w-7xl mx-auto">
        <header className="mb-12 flex justify-between items-end">
          <div>
            <h2 className="text-4xl font-bold text-zinc-900">Overview</h2>
            <p className="text-sm text-zinc-600 mt-2">Manage and track your issued certificates.</p>
          </div>
          <button className="bg-zinc-900 text-white rounded-full px-6 py-2.5 text-sm font-medium hover:bg-zinc-800 transition-all shadow-sm">
            Create Template
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200">
            <h3 className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">Total Templates</h3>
            <p className="text-3xl font-bold text-zinc-900">0</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200">
            <h3 className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">Issued Certificates</h3>
            <p className="text-3xl font-bold text-zinc-900">0</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200">
            <h3 className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">Active Recipients</h3>
            <p className="text-3xl font-bold text-zinc-900">0</p>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-20 text-center border border-zinc-200 shadow-sm">
          <div className="max-w-xs mx-auto">
            <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-6 text-zinc-400">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg>
            </div>
            <h4 className="text-base font-semibold text-zinc-900 mb-2">No certificates found</h4>
            <p className="text-sm text-zinc-600 mb-8">You haven't created any certificate templates yet. Start by designing your first one.</p>
            <button className="border border-zinc-200 rounded-full px-6 py-2 text-sm font-medium hover:bg-zinc-50 transition-all">
              Learn More
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
