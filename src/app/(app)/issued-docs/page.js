'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { FileCheck, Plus, Search, Calendar, Sparkles, Download, Loader2, Mail, Check, AlertCircle } from 'lucide-react'
import api from '@/lib/axios'
import IssueDocsModal from '@/components/issued-docs/IssueDocsModal'
import Modal from '@/components/Modal'
import { generateAndDownloadCertificate } from '@/utils/pdfGenerator'
import ConfirmModal from '@/components/ConfirmModal'

export default function IssuedDocsPage() {
  const router = useRouter()
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedMethod, setSelectedMethod] = useState('manual') // 'manual' | 'excel'
  const [docTemplates, setDocTemplates] = useState([])
  const [selectedDocId, setSelectedDocId] = useState('')
  const [loadingDocTemplates, setLoadingDocTemplates] = useState(false)
  const [downloadingId, setDownloadingId] = useState(null)
  const [smtpConfigured, setSmtpConfigured] = useState(false)
  const [hasFetchedTemplates, setHasFetchedTemplates] = useState(false)
  const [loadingSmtpCheck, setLoadingSmtpCheck] = useState(true)

  // Send email and prompt states
  const [sendingId, setSendingId] = useState(null)
  const [promptDoc, setPromptDoc] = useState(null)
  const [emailInput, setEmailInput] = useState('')
  const [emailInputError, setEmailInputError] = useState(null)
  const [showConfirmSendModal, setShowConfirmSendModal] = useState(false)
  const [docToSend, setDocToSend] = useState(null)

  // Fetch doc templates when modal opens
  useEffect(() => {
    if (isModalOpen && !hasFetchedTemplates) {
      setLoadingDocTemplates(true)
      api.get('/api/doc-templates')
        .then((res) => {
          setDocTemplates(Array.isArray(res.data) ? res.data : [])
          setLoadingDocTemplates(false)
          setHasFetchedTemplates(true)
        })
        .catch(() => setLoadingDocTemplates(false))
    }
  }, [isModalOpen, hasFetchedTemplates])

  // Debounce search input to avoid hitting database on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1) // Reset page to 1 when a new search query is typed
    }, 400)
    return () => clearTimeout(timer)
  }, [search])

  // Fetch paginated, searched docs (appends results on page changes)
  useEffect(() => {
    setLoading(true)
    api.get(`/api/issued-docs?page=${page}&limit=20&search=${encodeURIComponent(debouncedSearch)}`)
      .then((res) => {
        const newDocs = Array.isArray(res.data?.docs) ? res.data.docs : []
        setDocs((prev) => (page === 1 ? newDocs : [...prev, ...newDocs]))
        setTotalPages(res.data?.pagination?.totalPages || 1)
        setTotalCount(res.data?.pagination?.totalCount || 0)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [page, debouncedSearch])

  // Infinite scroll: IntersectionObserver logic
  const observer = useRef()
  const loadMoreRef = useCallback((node) => {
    if (loading) return
    if (observer.current) observer.current.disconnect()
    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && page < totalPages) {
        setPage((prevPage) => prevPage + 1)
      }
    })
    if (node) observer.current.observe(node)
  }, [loading, page, totalPages])

  // Check SMTP connection configuration
  useEffect(() => {
    api.get('/api/settings/email')
      .then((res) => {
        if (res.data && res.data.host) {
          setSmtpConfigured(true)
        } else {
          setSmtpConfigured(false)
        }
        setLoadingSmtpCheck(false)
      })
      .catch(() => {
        setSmtpConfigured(false)
        setLoadingSmtpCheck(false)
      })
  }, [])

  const filteredDocs = docs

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

  async function handleSendEmail(docId, email = null) {
    try {
      setSendingId(docId)
      const payload = { issuedDocId: docId }
      if (email) {
        payload.recipientEmail = email.trim()
      }

      await api.post('/api/issued-docs/send', payload, { timeout: 60000 })

      // Update local state on success
      setDocs((prev) =>
        prev.map((d) => {
          if (d.id !== docId) return d
          return {
            ...d,
            status: 'SENT',
            recipientEmail: email ? email.trim() : d.recipientEmail
          }
        })
      )

      setPromptDoc(null)
      setEmailInput('')
      setEmailInputError(null)
    } catch (err) {
      const errMsg = err?.response?.data?.error ?? err?.response?.data?.message ?? err?.message ?? 'Failed to send email. Please verify SMTP settings.'
      alert(errMsg)

      // Update local status to FAILED in the state
      setDocs((prev) =>
        prev.map((d) => {
          if (d.id !== docId) return d
          return {
            ...d,
            status: 'FAILED',
            recipientEmail: email ? email.trim() : d.recipientEmail
          }
        })
      )
    } finally {
      setSendingId(null)
    }
  }

  function triggerSendFlow(doc) {
    if (!doc.recipientEmail || doc.recipientEmail.trim() === '') {
      setPromptDoc(doc)
      setEmailInput('')
      setEmailInputError(null)
    } else {
      setDocToSend(doc)
      setShowConfirmSendModal(true)
    }
  }

  async function handleConfirmSend() {
    if (!docToSend) return
    const id = docToSend.id
    setShowConfirmSendModal(false)
    setDocToSend(null)
    await handleSendEmail(id)
  }

  function handlePromptSubmit(e) {
    e.preventDefault()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailInput.trim()) {
      setEmailInputError('Email address is required')
      return
    }
    if (!emailRegex.test(emailInput.trim())) {
      setEmailInputError('Please enter a valid email address')
      return
    }
    setEmailInputError(null)
    handleSendEmail(promptDoc.id, emailInput)
  }

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-100">
      {/* Top Bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-zinc-200 px-6 py-3.5 flex items-center justify-between">
        <div>
          <h1 className="text-sm md:text-lg font-bold text-zinc-900 leading-tight">Issued Certificates</h1>
          <p className="text-xs mt-1 text-zinc-500 font-medium">
            View, track, and manage all your generated recipient certificates.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex text-nowrap items-center gap-2 bg-brand-600 text-white rounded-xl md:rounded-full px-3 md:px-5 py-2 text-xs md:text-sm font-medium hover:bg-brand-700 transition-all shadow-sm cursor-pointer"
          >
            <Plus size={16} className='-mt-[2px]' />
            Issue New
          </button>
        </div>
      </div>

      <main className="px-4 md:px-8 py-4 w-full max-w-7xl mx-auto flex-1">
        {/* Toolbar / Search */}
        {docs.length > 0 && (
          <div className="mb-2 md:mb-6 flex items-center max-w-md bg-white rounded-xl border border-zinc-200 shadow-sm px-3.5 py-2">
            <Search size={18} className="text-zinc-400 mr-2 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search by recipient or event..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-sm text-zinc-900 placeholder-zinc-400 bg-transparent border-none outline-none"
            />
          </div>
        )}

        {loading && page === 1 ? (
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
            <h4 className="text-base font-semibold text-zinc-900 mb-2">No certificates issued yet</h4>
            <p className="text-sm text-zinc-700 font-medium mb-8 max-w-xs mx-auto">
              Ready to distribute certificates? Generate customized certificates for your recipients now.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-brand-600 text-white rounded-full px-6 py-2.5 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20 mx-auto cursor-pointer"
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
                  <tr className="bg-zinc-50/70 border-b text-nowrap border-zinc-200 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                    <th className="py-3 md:py-4 px-6">Recipient</th>
                    <th className="py-3 md:py-4 px-6">Event / Template</th>
                    <th className="py-3 md:py-4 px-6">Status</th>
                    <th className="py-3 md:py-4 px-6">Issued Date</th>
                    <th className="py-3 md:py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-sm">
                  {filteredDocs.map((doc) => (
                    <tr key={doc.id} className="hover:bg-zinc-50/50 transition-colors">
                      {/* Recipient */}
                      <td className="py-2 md:py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 md:w-9 md:h-9 bg-zinc-100 rounded-full flex items-center justify-center text-zinc-600 font-semibold border border-zinc-200">
                            {doc.recipientName ? doc.recipientName.charAt(0).toUpperCase() : '?'}
                          </div>
                          <div>
                            <p className="font-semibold text-zinc-900">{doc.recipientName}</p>
                            <p className="text-xs text-zinc-500 font-medium">{doc.recipientEmail}</p>
                          </div>
                        </div>
                      </td>

                      {/* Event / Template */}
                      <td className="py-2 md:py-4 px-6">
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
                      <td className="py-2 md:py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border
                          ${doc.status === 'SENT'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                            : doc.status === 'FAILED'
                              ? 'bg-red-50 text-red-700 border-red-100'
                              : 'bg-blue-50 text-blue-700 border-blue-100'
                          }`}
                        >
                          {doc.status === 'SENT' && <Check size={10} strokeWidth={3} />}
                          {doc.status === 'ISSUED' && <Sparkles size={10} />}
                          {doc.status === 'FAILED' && <AlertCircle size={10} />}
                          {doc.status}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="py-2 md:py-4 px-6 text-zinc-500 font-medium whitespace-nowrap">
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
                      <td className="py-2 md:py-4 px-6 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleDownload(doc)}
                          disabled={downloadingId === doc.id}
                          className="inline-flex items-center gap-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 disabled:opacity-50 py-1.5 px-3 rounded-full text-xs font-semibold transition-all border border-brand-100 hover:border-brand-200 cursor-pointer"
                        >
                          {downloadingId === doc.id ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Download size={13} />
                          )}
                          <span className='hidden md:block'>
                            Download
                          </span>
                        </button>

                        {doc.status === 'SENT' ? (
                          <button
                            onClick={() => triggerSendFlow(doc)}
                            disabled={sendingId === doc.id || downloadingId === doc.id}
                            className="inline-flex items-center gap-1.5 bg-white hover:bg-zinc-50 text-zinc-600 disabled:opacity-50 py-1.5 px-3 rounded-full text-xs font-semibold transition-all border border-zinc-200 hover:border-zinc-300 ml-2 cursor-pointer"
                          >
                            {sendingId === doc.id ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Mail size={13} className="text-zinc-400" />
                            )}
                            Resend
                          </button>
                        ) : (
                          <button
                            onClick={() => triggerSendFlow(doc)}
                            disabled={sendingId === doc.id || downloadingId === doc.id}
                            className="inline-flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 disabled:opacity-50 py-1.5 px-3 rounded-full text-xs font-semibold transition-all border border-blue-100 hover:border-blue-200 ml-2 cursor-pointer"
                          >
                            {sendingId === doc.id ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Mail size={13} className="text-blue-500" />
                            )}
                            Send
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Infinite Scroll Sentinel */}
            <div ref={loadMoreRef} className="py-4 border-t border-zinc-100 flex items-center justify-center gap-2 text-xs text-zinc-400 bg-zinc-50/50">
              {loading && page > 1 ? (
                <>
                  <Loader2 size={14} className="animate-spin text-brand-600" />
                  <span>Loading more certificates...</span>
                </>
              ) : page < totalPages ? (
                <span>Scroll down to load more</span>
              ) : totalCount > 0 ? (
                <span className="font-semibold text-zinc-400">All {totalCount} certificates loaded</span>
              ) : null}
            </div>
          </div>
        )}
      </main>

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
        smtpConfigured={smtpConfigured}
        loadingSmtpCheck={loadingSmtpCheck}
        handleContinue={handleContinue}
      />

      {/* Email Prompt Modal */}
      <Modal
        isOpen={!!promptDoc}
        onClose={() => setPromptDoc(null)}
        title="Send Certificate"
        maxWidth="max-w-md"
      >
        {promptDoc && (
          <>
            <p className="text-sm text-zinc-500 mb-6 leading-relaxed">
              Recipient <strong className="text-zinc-800">{promptDoc.recipientName}</strong> does not have an email address associated. Please enter one to send the certificate.
            </p>

            <form onSubmit={handlePromptSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wide mb-1.5">
                  Recipient Email Address
                </label>
                <input
                  type="email"
                  disabled={sendingId === promptDoc.id}
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value)
                    if (emailInputError) setEmailInputError(null)
                  }}
                  placeholder="e.g. name@example.com"
                  className={`input-default w-full ${emailInputError ? 'border-red-400 focus:border-red-500' : ''}`}
                  autoFocus
                />
                {emailInputError && (
                  <p className="text-xs text-red-500 font-semibold mt-1 px-1">{emailInputError}</p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={sendingId === promptDoc.id}
                  onClick={() => setPromptDoc(null)}
                  className="btn-secondary px-4 py-2 text-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingId === promptDoc.id}
                  className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-full px-5 py-2 text-sm font-semibold transition-all shadow-md shadow-brand-500/20 disabled:opacity-60 cursor-pointer"
                >
                  {sendingId === promptDoc.id ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Sending…
                    </>
                  ) : (
                    <>
                      <Mail size={14} />
                      Send Certificate
                    </>
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </Modal>
      {/* Send Confirmation Modal */}
      <ConfirmModal
        isOpen={showConfirmSendModal && !!docToSend}
        onClose={() => {
          setShowConfirmSendModal(false)
          setDocToSend(null)
        }}
        onConfirm={handleConfirmSend}
        title={docToSend?.status === 'SENT' ? 'Resend Certificate Email' : 'Send Certificate Email'}
        message={
          docToSend?.status === 'SENT'
            ? `Are you sure you want to resend the certificate email to ${docToSend?.recipientName} (${docToSend?.recipientEmail})?`
            : `Are you sure you want to send the certificate email to ${docToSend?.recipientName} (${docToSend?.recipientEmail})?`
        }
        confirmText={docToSend?.status === 'SENT' ? 'Resend' : 'Send'}
        cancelText="Cancel"
        variant="brand"
        isDestructive={false}
      />
    </div>
  )
}
