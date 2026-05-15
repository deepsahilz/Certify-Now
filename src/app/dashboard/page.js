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
    <div className="min-h-screen bg-surface-50">
      <nav className="border-b bg-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold gradient-text">CertifyNow V2</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-surface-600">{user.email}</span>
          <form action={logout}>
            <button className="text-sm font-medium text-danger-500 hover:text-danger-600">
              Sign Out
            </button>
          </form>
        </div>
      </nav>

      <main className="p-8">
        <div className="max-w-6xl mx-auto">
          <header className="mb-8">
            <h2 className="text-3xl font-bold text-surface-900">Dashboard</h2>
            <p className="text-surface-500">Welcome back! Here's an overview of your certificates.</p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 bg-white shadow-sm border border-surface-200">
              <h3 className="text-sm font-medium text-surface-500 mb-1">Templates</h3>
              <p className="text-2xl font-bold text-surface-900">0</p>
            </div>
            <div className="glass-card p-6 bg-white shadow-sm border border-surface-200">
              <h3 className="text-sm font-medium text-surface-500 mb-1">Certificates</h3>
              <p className="text-2xl font-bold text-surface-900">0</p>
            </div>
            <div className="glass-card p-6 bg-white shadow-sm border border-surface-200">
              <h3 className="text-sm font-medium text-surface-500 mb-1">Recipients</h3>
              <p className="text-2xl font-bold text-surface-900">0</p>
            </div>
          </div>
          
          <div className="mt-12 text-center p-12 border-2 border-dashed border-surface-200 rounded-2xl">
            <p className="text-surface-500">No data found. Start by creating a design template!</p>
          </div>
        </div>
      </main>
    </div>
  )
}
