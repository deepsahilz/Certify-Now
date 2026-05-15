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
    <div className="bg-zinc-100 min-h-screen">

      <main className="p-10 max-w-7xl mx-auto">
        <header className="mb-12 flex justify-between items-end">
          <div>
            <h2 className="text-4xl font-bold text-zinc-900">Overview</h2>
            <p className="text-sm text-zinc-700 mt-2 font-medium">Manage and track your issued certificates.</p>
          </div>
          <button className="bg-brand-600 text-white rounded-full px-6 py-2.5 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20">
            Create Template
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Total Templates</h3>
            <p className="text-3xl font-bold text-zinc-900">0</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Issued Certificates</h3>
            <p className="text-3xl font-bold text-zinc-900">0</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Active Recipients</h3>
            <p className="text-3xl font-bold text-zinc-900">0</p>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-20 text-center border border-zinc-200 shadow-sm">
          <div className="max-w-xs mx-auto">
            <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-6 text-zinc-400">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg>
            </div>
            <h4 className="text-base font-semibold text-zinc-900 mb-2">No certificates found</h4>
            <p className="text-sm text-zinc-700 mb-8 font-medium">You haven't created any certificate templates yet. Start by designing your first one.</p>
            <button className="border border-zinc-300 text-zinc-900 rounded-full px-6 py-2 text-sm font-bold hover:bg-zinc-50 transition-all">
              Learn More
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
