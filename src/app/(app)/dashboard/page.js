import { createClient } from '@/utils/supabase/server'
import prisma from '@/lib/prisma'
import Link from 'next/link'
import { Plus, Award, Library, Users, FileCheck } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let templatesCount = 0
  let issuedCount = 0
  let activeRecipientsCount = 0

  if (user) {
    try {
      templatesCount = await prisma.docTemplate.count({
        where: { ownerId: user.id }
      })
      issuedCount = await prisma.issuedDoc.count({
        where: { ownerId: user.id }
      })
      const activeRecipientsResult = await prisma.issuedDoc.groupBy({
        by: ['recipientEmail'],
        where: { ownerId: user.id },
      })
      activeRecipientsCount = activeRecipientsResult.length
    } catch (err) {
      console.error('Failed to load dashboard statistics:', err)
    }
  }

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-100">
      {/* Top Bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-zinc-200 px-6 py-3.5 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-zinc-900 leading-tight">Dashboard</h1>
          <p className="text-xs text-zinc-500 font-medium">
            Manage and track your issued certificates.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/event-templates/new"
            className="flex items-center gap-2 bg-brand-600 text-white rounded-full px-5 py-2 text-sm font-medium hover:bg-brand-700 transition-all shadow-sm cursor-pointer animate-in fade-in duration-200"
          >
            <Plus size={16} />
            Create Template
          </Link>
        </div>
      </div>

      <main className="p-8 w-full max-w-7xl mx-auto flex-1 space-y-8 animate-in fade-in duration-200">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Total Events</h3>
              <p className="text-3xl font-bold text-zinc-900">{templatesCount}</p>
            </div>
            <div className="p-3.5 bg-indigo-50 rounded-xl text-indigo-600">
              <Library size={24} />
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Issued Certificates</h3>
              <p className="text-3xl font-bold text-zinc-900">{issuedCount}</p>
            </div>
            <div className="p-3.5 bg-emerald-50 rounded-xl text-emerald-600">
              <Award size={24} />
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Active Recipients</h3>
              <p className="text-3xl font-bold text-zinc-900">{activeRecipientsCount}</p>
            </div>
            <div className="p-3.5 bg-amber-50 rounded-xl text-amber-600">
              <Users size={24} />
            </div>
          </div>
        </div>

        {issuedCount === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-2xl p-24 text-center border border-zinc-200 shadow-sm">
            <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <FileCheck size={24} className="text-brand-600" />
            </div>
            <h4 className="text-base font-semibold text-zinc-900 mb-2">No certificates issued yet</h4>
            <p className="text-sm text-zinc-700 font-medium mb-8 max-w-xs mx-auto">
              Ready to distribute certificates? Create event templates and start issuing them to your recipients.
            </p>
            <Link
              href="/issued-docs"
              className="inline-flex items-center gap-2 bg-brand-600 text-white rounded-full px-6 py-2.5 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20 mx-auto cursor-pointer"
            >
              <Plus size={16} />
              Issue Your First Certificate
            </Link>
          </div>
        ) : (
          /* Activity block when there are certificates */
          <div className="bg-white rounded-2xl p-8 border border-zinc-200 shadow-sm space-y-4">
            <h4 className="text-lg font-bold text-zinc-900">Recent Activity</h4>
            <p className="text-sm text-zinc-500 font-medium leading-relaxed">
              You have successfully issued <span className="text-zinc-950 font-bold">{issuedCount}</span> certificates to your recipients. You can view, download, or resend them anytime from the <Link href="/issued-docs" className="text-brand-600 hover:text-brand-700 font-semibold underline transition-colors">Issued Documents</Link> section.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
