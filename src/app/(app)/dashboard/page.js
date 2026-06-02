import { createClient } from '@/utils/supabase/server'
import prisma from '@/lib/prisma'
import Link from 'next/link'
import {
  Plus,
  Award,
  Library,
  Users,
  FileCheck,
  Mail,
  PenTool,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  ChevronRight,
  TrendingUp
} from 'lucide-react'
import { formatRelativeTime } from '@/utils/helpers/date'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let templatesCount = 0
  let issuedCount = 0
  let activeRecipientsCount = 0
  let recentActivity = []
  let statusStats = { sent: 0, failed: 0, generated: 0 }
  let topEvents = []
  let isSmtpConfigured = false
  let isDesignCreated = false

  if (user) {
    try {
      const [
        templatesCountResult,
        issuedCountResult,
        activeRecipientsResult,
        emailSettingsResult,
        designsCountResult,
        recentActivityResult,
        statusStatsResult,
        dbTopEventsResult
      ] = await Promise.all([
        prisma.docTemplate.count({ where: { ownerId: user.id } }),
        prisma.issuedDoc.count({ where: { ownerId: user.id } }),
        prisma.issuedDoc.groupBy({
          by: ['recipientEmail'],
          where: { ownerId: user.id },
        }),
        prisma.emailSettings.findUnique({ where: { ownerId: user.id } }),
        prisma.designTemplate.count({ where: { ownerId: user.id } }),
        prisma.issuedDoc.findMany({
          where: { ownerId: user.id },
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            docTemplate: { select: { name: true } }
          }
        }),
        prisma.issuedDoc.groupBy({
          by: ['status'],
          where: { ownerId: user.id },
          _count: { _all: true }
        }),
        prisma.docTemplate.findMany({
          where: { ownerId: user.id },
          select: {
            id: true,
            name: true,
            _count: { select: { issuedDocs: true } }
          },
          orderBy: { issuedDocs: { _count: 'desc' } },
          take: 4
        })
      ])

      templatesCount = templatesCountResult
      issuedCount = issuedCountResult
      activeRecipientsCount = activeRecipientsResult.length
      isSmtpConfigured = !!emailSettingsResult?.host
      isDesignCreated = designsCountResult > 0
      recentActivity = recentActivityResult

      // Map status stats from the consolidated query
      const stats = { sent: 0, failed: 0, generated: 0 }
      statusStatsResult.forEach((item) => {
        if (item.status === 'SENT') stats.sent = item._count._all
        else if (item.status === 'FAILED') stats.failed = item._count._all
        else if (item.status === 'ISSUED') stats.generated = item._count._all
      })
      statusStats = stats

      topEvents = dbTopEventsResult.map(te => ({
        id: te.id,
        name: te.name,
        count: te._count?.issuedDocs || 0
      }))

    } catch (err) {
      console.error('Failed to load dashboard statistics:', err)
    }
  }

  // Calculate success rates
  const totalDispatched = statusStats.sent + statusStats.failed
  const deliveryRate = totalDispatched > 0
    ? Math.round((statusStats.sent / totalDispatched) * 100)
    : 100

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-100/50">
      {/* Top Bar */}
      <div className="relative md:sticky md:top-0 z-20 bg-white border-b border-zinc-200 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-md md:text-lg font-bold text-zinc-900 leading-tight">Dashboard</h1>
          <p className="text-xs text-zinc-500 font-medium hidden sm:block">
            Manage and track your issued certificates.
          </p>
        </div>
        {/* <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/issued-docs/new"
            className="flex items-center gap-1.5 bg-brand-600 text-white rounded-full px-3.5 py-1.5 sm:px-5 sm:py-2 text-xs sm:text-sm font-medium hover:bg-brand-700 transition-all shadow-sm cursor-pointer animate-in fade-in duration-200 shrink-0"
          >
            <Plus size={14} className="sm:w-4 sm:h-4" />
            <span className="sm:hidden">Issue</span>
            <span className="hidden sm:inline">Issue Certificates</span>
          </Link>
        </div> */}
      </div>

      <main className="p-4 sm:p-8 w-full max-w-7xl mx-auto flex-1 space-y-6 sm:space-y-8 animate-in fade-in duration-200">



        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-zinc-200 flex items-center justify-between min-w-0">
            <div className="min-w-0">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1 sm:mb-2">Total Events</h3>
              <p className="text-2xl sm:text-3xl font-bold text-zinc-900 leading-none">{templatesCount}</p>
              <p className="text-[10px] text-zinc-400 font-semibold mt-1">blueprints mapped</p>
            </div>
            <div className="p-2.5 sm:p-3.5 bg-indigo-50 rounded-xl text-indigo-600 shrink-0">
              <Library size={20} className="sm:w-6 sm:h-6" />
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-zinc-200 flex items-center justify-between min-w-0">
            <div className="min-w-0">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1 sm:mb-2">Issued Certificates</h3>
              <p className="text-2xl sm:text-3xl font-bold text-zinc-900 leading-none">{issuedCount}</p>
              <p className="text-[10px] text-zinc-400 font-semibold mt-1">total generated credentials</p>
            </div>
            <div className="p-2.5 sm:p-3.5 bg-emerald-50 rounded-xl text-emerald-600 shrink-0">
              <Award size={20} className="sm:w-6 sm:h-6" />
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-zinc-200 flex items-center justify-between min-w-0">
            <div className="min-w-0">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1 sm:mb-2">Active Recipients</h3>
              <p className="text-2xl sm:text-3xl font-bold text-zinc-900 leading-none">{activeRecipientsCount}</p>
              <p className="text-[10px] text-zinc-400 font-semibold mt-1">unique certified users</p>
            </div>
            <div className="p-2.5 sm:p-3.5 bg-amber-50 rounded-xl text-amber-600 shrink-0">
              <Users size={20} className="sm:w-6 sm:h-6" />
            </div>
          </div>
        </div>

        {issuedCount === 0 ? (
          /* Empty Onboarding Checklist State */
          <div className="bg-white rounded-2xl p-10 border border-zinc-200 shadow-sm space-y-8">
            <div className="text-center max-w-lg mx-auto space-y-2">
              <div className="w-12 h-12 bg-brand-50 rounded-full flex items-center justify-center mx-auto text-brand-600 mb-2">
                <Sparkles size={20} />
              </div>
              <h2 className="text-lg font-bold text-zinc-900">Welcome to CertifyNow</h2>
              <p className="text-sm text-zinc-500 font-medium">
                Follow these simple steps to build your credentialing pipeline and issue your first certificates.
              </p>
            </div>

            {/* Checklist items */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
              {/* Step 1: SMTP */}
              <div className={`p-5 rounded-2xl border flex items-start gap-4 transition-all ${isSmtpConfigured ? 'bg-zinc-50/50 border-zinc-200' : 'bg-white border-zinc-200 hover:shadow-md'}`}>
                <div className={`p-2.5 rounded-xl ${isSmtpConfigured ? 'bg-emerald-50 text-emerald-600' : 'bg-zinc-100 text-zinc-500'}`}>
                  {isSmtpConfigured ? <CheckCircle2 size={18} /> : <Mail size={18} />}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wide">1. Set Up Custom SMTP</h4>
                  <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">Configure email dispatch servers in Settings to send certificates to recipients.</p>
                  {!isSmtpConfigured && (
                    <Link href="/settings" className="inline-flex items-center gap-1 text-[11px] text-brand-600 hover:text-brand-700 font-bold mt-2.5">
                      Configure SMTP <ChevronRight size={12} />
                    </Link>
                  )}
                </div>
              </div>

              {/* Step 2: Design */}
              <div className={`p-5 rounded-2xl border flex items-start gap-4 transition-all ${isDesignCreated ? 'bg-zinc-50/50 border-zinc-200' : 'bg-white border-zinc-200 hover:shadow-md'}`}>
                <div className={`p-2.5 rounded-xl ${isDesignCreated ? 'bg-emerald-50 text-emerald-600' : 'bg-zinc-100 text-zinc-500'}`}>
                  {isDesignCreated ? <CheckCircle2 size={18} /> : <PenTool size={18} />}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wide">2. Create Design Layout</h4>
                  <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">Upload a certificate PDF layout and map dynamic placeholders like recipient names.</p>
                  {!isDesignCreated && (
                    <Link href="/design-templates/new" className="inline-flex items-center gap-1 text-[11px] text-brand-600 hover:text-brand-700 font-bold mt-2.5">
                      Create Design <ChevronRight size={12} />
                    </Link>
                  )}
                </div>
              </div>

              {/* Step 3: Event Template */}
              <div className={`p-5 rounded-2xl border flex items-start gap-4 transition-all ${templatesCount > 0 ? 'bg-zinc-50/50 border-zinc-200' : 'bg-white border-zinc-200 hover:shadow-md'}`}>
                <div className={`p-2.5 rounded-xl ${templatesCount > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-zinc-100 text-zinc-500'}`}>
                  {templatesCount > 0 ? <CheckCircle2 size={18} /> : <Library size={18} />}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wide">3. Build Event blueprint</h4>
                  <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">Bundle your design template and email template together under an Event template.</p>
                  {templatesCount === 0 && (
                    <Link href="/event-templates/new" className="inline-flex items-center gap-1 text-[11px] text-brand-600 hover:text-brand-700 font-bold mt-2.5">
                      Build Event Template <ChevronRight size={12} />
                    </Link>
                  )}
                </div>
              </div>

              {/* Step 4: Issue */}
              <div className="p-5 rounded-2xl border border-zinc-200 bg-white hover:shadow-md flex items-start gap-4 transition-all">
                <div className="p-2.5 bg-zinc-100 text-zinc-500 rounded-xl">
                  <FileCheck size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wide">4. Issue Certificates</h4>
                  <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">Enter recipient names or upload an Excel sheet to immediately issue credentials.</p>
                  <Link href="/issued-docs" className="inline-flex items-center gap-1 text-[11px] text-brand-600 hover:text-brand-700 font-bold mt-2.5">
                    Start Issuing <ChevronRight size={12} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Visual Widgets Subgrid */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

            {/* Left Column: Recent Activity Table */}
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 lg:col-span-2 space-y-5">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <div>
                  <h4 className="text-sm font-bold text-zinc-900">Recent Certificates Activity</h4>
                  <p className="text-xs text-zinc-500 mt-0.5">Realtime view of recently issued certificates.</p>
                </div>
                <Link
                  href="/issued-docs"
                  className="text-xs text-brand-600 hover:text-brand-700 font-bold flex items-center gap-1"
                >
                  View All <ArrowRight size={12} />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="text-zinc-500 font-bold border-b border-zinc-100 pb-2 uppercase tracking-wider text-[10px]">
                      <th className="py-2.5">Recipient</th>
                      <th className="py-2.5 hidden sm:table-cell">Event Template</th>
                      <th className="py-2.5">Status</th>
                      <th className="py-2.5 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-50 font-medium">
                    {recentActivity.map((act) => (
                      <tr key={act.id} className="hover:bg-zinc-50/50 transition-colors">
                        <td className="py-3 pr-2 min-w-0">
                          <p className="font-semibold text-zinc-900 truncate">{act.recipientName}</p>
                          <p className="text-[10px] text-zinc-400 truncate">{act.recipientEmail}</p>
                          <p className="text-[10px] text-brand-600 font-semibold sm:hidden mt-0.5 truncate">
                            {act.docTemplate?.name || 'Deleted Event'}
                          </p>
                        </td>
                        <td className="py-3 text-zinc-600 hidden sm:table-cell truncate max-w-[200px]">
                          {act.docTemplate?.name || 'Deleted Event'}
                        </td>
                        <td className="py-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold border shrink-0
                            ${act.status === 'SENT'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                              : act.status === 'FAILED'
                                ? 'bg-red-50 text-red-700 border-red-100'
                                : 'bg-blue-50 text-blue-700 border-blue-100'
                            }`}
                          >
                            {act.status}
                          </span>
                        </td>
                        <td className="py-3 text-right text-zinc-400 font-normal shrink-0">
                          {formatRelativeTime(act.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Column: Analytics Cards */}
            <div className="space-y-6">

              {/* Deliverability Health Card */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-zinc-900">Deliverability Health</h4>
                  <p className="text-xs text-zinc-500 mt-0.5">Email dispatch success metrics.</p>
                </div>

                {/* Big Circular percentage placeholder / stats display */}
                <div className="bg-zinc-50 rounded-xl p-4 flex items-center justify-between border border-zinc-100">
                  <div className="space-y-0.5">
                    <p className="text-2xl font-black text-zinc-900">{deliveryRate}%</p>
                    <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wide">Success Rate</p>
                  </div>
                  <div className={`p-2 rounded-lg ${deliveryRate > 90 ? 'bg-emerald-50 text-emerald-600' : deliveryRate > 70 ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'}`}>
                    <TrendingUp size={20} />
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between font-medium">
                    <span className="text-zinc-500 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Emails Delivered
                    </span>
                    <span className="font-bold text-zinc-900">{statusStats.sent}</span>
                  </div>
                  <div className="flex items-center justify-between font-medium">
                    <span className="text-zinc-500 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-500" />
                      Generated (No Email)
                    </span>
                    <span className="font-bold text-zinc-900">{statusStats.generated}</span>
                  </div>
                  <div className="flex items-center justify-between font-medium">
                    <span className="text-zinc-500 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-red-500" />
                      Delivery Failures
                    </span>
                    <span className="font-bold text-zinc-900">{statusStats.failed}</span>
                  </div>
                </div>
              </div>

              {/* Top Event Templates */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-zinc-900">Top Active Events</h4>
                  <p className="text-xs text-zinc-500 mt-0.5">Events sorted by certificate volume.</p>
                </div>

                {topEvents.length === 0 ? (
                  <p className="text-xs text-zinc-400 text-center py-4">No events data available.</p>
                ) : (
                  <div className="space-y-3.5">
                    {topEvents.map((evt) => {
                      const sharePct = issuedCount > 0 ? Math.round((evt.count / issuedCount) * 100) : 0
                      return (
                        <div key={evt.id} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="text-zinc-700 truncate pr-4">{evt.name}</span>
                            <span className="text-zinc-400 font-normal shrink-0">{evt.count} certs ({sharePct}%)</span>
                          </div>
                          <div className="w-full bg-zinc-100 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-brand-500 h-full rounded-full transition-all duration-500"
                              style={{ width: `${sharePct}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

            </div>

          </div>
        )}
      </main>
    </div>
  )
}
