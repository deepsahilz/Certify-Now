'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { FileCheck, Plus, Search, Calendar, Sparkles, Download, Loader2 } from 'lucide-react'
import api from '@/lib/axios'
import IssueDocsModal from '@/components/issued-docs/IssueDocsModal'
import { generateAndDownloadCertificate } from '@/utils/pdfGenerator'

export default function IssuedDocsPage() {
  const router = useRouter()
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedMethod, setSelectedMethod] = useState('manual') // 'manual' | 'excel'
  const [docTemplates, setDocTemplates] = useState([])
  const [selectedDocId, setSelectedDocId] = useState('')
  const [loadingDocTemplates, setLoadingDocTemplates] = useState(false)
  const [downloadingId, setDownloadingId] = useState(null)

  // Fetch doc templates when modal opens
  useEffect(() => {
    if (isModalOpen && docTemplates.length === 0) {
      setLoadingDocTemplates(true)
      api.get('/api/doc-templates')
        .then((res) => {
          setDocTemplates(Array.isArray(res.data) ? res.data : [])
          setLoadingDocTemplates(false)
        })
        .catch(() => setLoadingDocTemplates(false))
    }
  }, [isModalOpen, docTemplates])

  useEffect(() => {
    api.get('/api/issued-docs')
      .then((res) => {
        setDocs(Array.isArray(res.data) ? res.data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filteredDocs = docs.filter((doc) => {
    const term = search.toLowerCase()
    return (
      doc.recipientName?.toLowerCase().includes(term) ||
      doc.recipientEmail?.toLowerCase().includes(term) ||
      doc.docTemplate?.name?.toLowerCase().includes(term)
    )
  })

  function handleContinue() {
    if (!selectedDocId) return
    setIsModalOpen(false)
    router.push(`/issued-docs/new?method=${selectedMethod}&docTemplateId=${selectedDocId}`)
  }

  async function handleDownload(doc) {
    try {
      setDownloadingId(doc.id)
      await generateAndDownloadCertificate(doc)
    } catch (err) {
      console.error('Failed to generate PDF download:', err)
      alert(err.message === 'Template asset path not found.' ? err.message : 'Could not generate PDF. Please try again.')
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <main className="p-10 w-full max-w-7xl mx-auto relative">
      {/* Header */}
      <header className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl font-bold text-zinc-900 tracking-tight">Issued Documents</h2>
          <p className="text-sm text-zinc-700 mt-2 font-medium">
            View, track, and manage all your generated recipient certificates.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-brand-600 text-white rounded-full px-6 py-2.5 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20"
        >
          <Plus size={16} />
          Issue Docs
        </button>

        {/* Issuing Setup Modal */}
        <IssueDocsModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          selectedMethod={selectedMethod}
          setSelectedMethod={setSelectedMethod}
          docTemplates={docTemplates}
          selectedDocId={selectedDocId}
          setSelectedDocId={setSelectedDocId}
          loadingDocTemplates={loadingDocTemplates}
          handleContinue={handleContinue}
        />
      </header>

      {/* Toolbar / Search */}
      {docs.length > 0 && (
        <div className="mb-6 flex items-center max-w-md bg-white rounded-xl border border-zinc-200 shadow-sm px-3.5 py-2">
          <Search size={18} className="text-zinc-400 mr-2 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search by recipient or template..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-sm text-zinc-900 placeholder-zinc-400 bg-transparent border-none outline-none"
          />
        </div>
      )}

      {loading ? (
        /* Loading Skeleton Table */
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="bg-zinc-50 border-b border-zinc-200 h-12 animate-pulse" />
          <div className="p-6 space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
                <div className="space-y-2 w-1/3">
                  <div className="h-3 bg-zinc-100 rounded-full w-3/4 animate-pulse" />
                  <div className="h-2 bg-zinc-100 rounded-full w-1/2 animate-pulse" />
                </div>
                <div className="h-3 bg-zinc-100 rounded-full w-1/4 animate-pulse" />
                <div className="h-6 bg-zinc-100 rounded-full w-16 animate-pulse" />
                <div className="h-3 bg-zinc-100 rounded-full w-20 animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      ) : docs.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-2xl p-24 text-center border border-zinc-200 shadow-sm">
          <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <FileCheck size={24} className="text-brand-600" />
          </div>
          <h4 className="text-base font-semibold text-zinc-900 mb-2">No documents issued yet</h4>
          <p className="text-sm text-zinc-700 font-medium mb-8 max-w-xs mx-auto">
            Ready to distribute certificates? Generate customized documents for your recipients now.
          </p>
          <button
            onClick={() => router.push('/issued-docs/new')}
            className="flex items-center gap-2 bg-brand-600 text-white rounded-full px-6 py-2.5 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20 mx-auto"
          >
            <Plus size={16} />
            Issue Your First Certificate
          </button>
        </div>
      ) : filteredDocs.length === 0 ? (
        /* No Search Results */
        <div className="bg-white rounded-2xl p-16 text-center border border-zinc-200 shadow-sm">
          <p className="text-sm text-zinc-500 font-medium">No results match your search term.</p>
        </div>
      ) : (
        /* Data Table */
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-zinc-50/70 border-b border-zinc-200 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                  <th className="py-4 px-6">Recipient</th>
                  <th className="py-4 px-6">Event / Template</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Issued Date</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-sm">
                {filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-zinc-50/50 transition-colors">
                    {/* Recipient */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-zinc-100 rounded-full flex items-center justify-center text-zinc-600 font-semibold border border-zinc-200">
                          {doc.recipientName ? doc.recipientName.charAt(0).toUpperCase() : '?'}
                        </div>
                        <div>
                          <p className="font-semibold text-zinc-900">{doc.recipientName}</p>
                          <p className="text-xs text-zinc-500 font-medium">{doc.recipientEmail}</p>
                        </div>
                      </div>
                    </td>

                    {/* Event / Template */}
                    <td className="py-4 px-6">
                      <div className="min-w-0">
                        <p className="font-semibold text-zinc-700">
                          {doc.docTemplate?.name}
                        </p>
                        {doc.docTemplate?.designTemplate && (
                          <p className="text-xs text-zinc-400 font-medium">
                            Layout: {doc.docTemplate.designTemplate.name}
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border
                        ${doc.status === 'ISSUED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : doc.status === 'FAILED'
                            ? 'bg-red-50 text-red-700 border-red-100'
                            : 'bg-amber-50 text-amber-700 border-amber-100'
                        }`}
                      >
                        {doc.status === 'ISSUED' && <Sparkles size={10} />}
                        {doc.status}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-4 px-6 text-zinc-500 font-medium whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-zinc-400" />
                        {new Date(doc.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleDownload(doc)}
                        disabled={downloadingId === doc.id}
                        className="inline-flex items-center gap-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 disabled:opacity-50 py-1.5 px-3 rounded-full text-xs font-semibold transition-all border border-brand-100 hover:border-brand-200"
                      >
                        {downloadingId === doc.id ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <Download size={13} />
                        )}
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </main>
  )
}
