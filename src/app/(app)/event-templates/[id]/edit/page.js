'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { ChevronLeft, PenTool, Mail, Check, Loader2, AlertTriangle } from 'lucide-react'
import api from '@/lib/axios'

export default function EditDocTemplatePage() {
  const { id } = useParams()
  const router = useRouter()

  // Form state
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [selectedDesignId, setSelectedDesignId] = useState(null)
  const [selectedEmailId, setSelectedEmailId] = useState('default')

  // Design template picker state
  const [designTemplates, setDesignTemplates] = useState([])
  const [loadingDesigns, setLoadingDesigns] = useState(true)

  // Email template picker state
  const [emailTemplates, setEmailTemplates] = useState([])
  const [loadingEmails, setLoadingEmails] = useState(true)

  // Loading doc template state
  const [loadingDoc, setLoadingDoc] = useState(true)

  // Submit state
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    // 1. Fetch all design templates for picker
    api.get('/api/templates')
      .then((res) => {
        setDesignTemplates(Array.isArray(res.data) ? res.data : [])
        setLoadingDesigns(false)
      })
      .catch(() => setLoadingDesigns(false))

    // 2. Fetch all email templates for picker
    api.get('/api/email-templates')
      .then((res) => {
        setEmailTemplates(Array.isArray(res.data) ? res.data : [])
        setLoadingEmails(false)
      })
      .catch(() => setLoadingEmails(false))

    // 3. Fetch the current doc template being edited
    if (id) {
      api.get(`/api/doc-templates/${id}`)
        .then((res) => {
          const doc = res.data
          setName(doc.name || '')
          setDescription(doc.description || '')
          setSelectedDesignId(doc.designTemplateId || null)
          setSelectedEmailId(doc.emailTemplateId || 'default')
          setLoadingDoc(false)
        })
        .catch((err) => {
          setError(err?.response?.data?.error || 'Failed to load event template.')
          setLoadingDoc(false)
        })
    }
  }, [id])

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError('Event name is required.')
      return
    }

    setSaving(true)
    try {
      await api.patch(`/api/doc-templates/${id}`, {
        name: name.trim(),
        description: description.trim() || null,
        designTemplateId: selectedDesignId,
        emailTemplateId: selectedEmailId === 'default' ? null : selectedEmailId,
      })
      router.push('/event-templates')
    } catch (err) {
      setError(err?.response?.data?.error ?? 'Something went wrong. Please try again.')
      setSaving(false)
    }
  }

  if (loadingDoc) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 size={24} className="animate-spin text-brand-600" />
      </div>
    )
  }

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-100">
      {/* Top Bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-zinc-200 px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => router.back()}
            className="text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-zinc-900 leading-tight truncate">Edit Event Template</h1>
            <p className="text-xs text-zinc-500 font-medium hidden sm:block">
              Update your event name, pick a different design template, and save.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => router.back()}
            className="btn-secondary px-4 sm:px-5 py-2 cursor-pointer text-xs sm:text-sm shrink-0"
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="event-template-form"
            disabled={saving}
            className="flex items-center gap-1.5 sm:gap-2 bg-brand-600 text-white rounded-full px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer shrink-0"
          >
            {saving ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <span className="hidden sm:inline">Save Changes</span>
                <span className="sm:hidden">Save</span>
              </>
            )}
          </button>
        </div>
      </div>

      <main className="p-4 sm:p-8 w-full max-w-3xl mx-auto flex-1 space-y-4 sm:space-y-6">
        
        {/* Warning Alert Banner */}
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl p-4 text-xs leading-relaxed flex items-start gap-3 shadow-xs">
          <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={16} />
          <div>
            <span className="font-bold text-[11px] uppercase tracking-wider block mb-1">Attention: Affects Existing Certificates</span>
            Modifying this event template (such as changing the linked design template) will immediately affect all previously issued certificates under this event. When downloaded or resent, they will render using the updated design.
          </div>
        </div>

        <form id="event-template-form" onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">

          {/* ── Event Info ── */}
          <section className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-6 shadow-sm space-y-4 sm:space-y-5">
            <h3 className="text-sm font-semibold text-zinc-900">Event Info</h3>

            <div className="space-y-1.5">
              <label htmlFor="doc-name" className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide">
                Event Name <span className="text-red-500">*</span>
              </label>
              <input
                id="doc-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. React Summit 2025"
                className="input-default w-full"
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="doc-description" className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide">
                Description <span className="text-zinc-400 font-normal normal-case">(optional)</span>
              </label>
              <textarea
                id="doc-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of the event or certificate batch…"
                rows={3}
                className="input-default w-full resize-none py-2.5 h-auto"
              />
            </div>
          </section>

          {/* ── Design Template Picker ── */}
          <section className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-6 shadow-sm space-y-3 sm:space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900">Design Template</h3>
              <p className="text-xs text-zinc-500 mt-0.5">Select the certificate layout to use for this event.</p>
            </div>

            {loadingDesigns ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="rounded-xl border border-zinc-100 bg-zinc-50 animate-pulse h-32" />
                ))}
              </div>
            ) : designTemplates.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-10 text-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50">
                <PenTool size={22} className="text-zinc-400" />
                <p className="text-sm text-zinc-600 font-medium">No design templates yet.</p>
                <button
                  type="button"
                  onClick={() => router.push('/design-templates/new')}
                  className="text-xs text-brand-600 font-semibold hover:underline"
                >
                  Create one first →
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {/* None option */}
                <button
                  type="button"
                  onClick={() => setSelectedDesignId(null)}
                  className={`relative rounded-xl border-2 overflow-hidden h-32 flex items-center justify-center text-xs font-medium transition-all
                  ${selectedDesignId === null
                      ? 'border-brand-500 bg-brand-50 text-brand-700'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-500 hover:border-zinc-300'
                    }`}
                >
                  {selectedDesignId === null && (
                    <div className="absolute top-2 right-2 w-5 h-5 bg-brand-600 rounded-full flex items-center justify-center">
                      <Check size={11} strokeWidth={3} className="text-white" />
                    </div>
                  )}
                  None
                </button>

                {designTemplates.map((dt) => (
                  <button
                    key={dt.id}
                    type="button"
                    onClick={() => setSelectedDesignId(dt.id)}
                    className={`relative rounded-xl border-2 overflow-hidden h-32 transition-all bg-zinc-100 group
                    ${selectedDesignId === dt.id
                        ? 'border-brand-500 shadow-md shadow-brand-200'
                        : 'border-zinc-200 hover:border-zinc-300'
                      }`}
                  >
                    {/* Preview thumbnail */}
                    {dt.previewUrl ? (
                      <Image
                        src={dt.previewUrl}
                        alt={dt.name}
                        fill
                        className="object-contain p-2"
                        sizes="200px"
                      />
                    ) : (
                      <div className="w-full h-full bg-zinc-100 flex items-center justify-center">
                        <PenTool size={20} className="text-zinc-400" />
                      </div>
                    )}

                    {/* Selected check */}
                    {selectedDesignId === dt.id && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-brand-600 rounded-full flex items-center justify-center z-10">
                        <Check size={11} strokeWidth={3} className="text-white" />
                      </div>
                    )}

                    {/* Name label */}
                    <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm px-2 py-1.5 z-10">
                      <p className="text-[10px] font-semibold text-zinc-800 truncate">{dt.name}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* ── Email Template Picker ── */}
          <section className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-6 shadow-sm space-y-3 sm:space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900">Email Template</h3>
              <p className="text-xs text-zinc-500 mt-0.5">Select the email layout that will be sent with this certificate.</p>
            </div>

            {loadingEmails ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-pulse">
                <div className="h-20 bg-zinc-50 border border-zinc-100 rounded-xl" />
                <div className="h-20 bg-zinc-50 border border-zinc-100 rounded-xl" />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {emailTemplates.map((et) => {
                  const isSelected = selectedEmailId === et.id

                  return (
                    <button
                      key={et.id}
                      type="button"
                      onClick={() => setSelectedEmailId(et.id)}
                      className={`relative rounded-xl border-2 p-4 text-left transition-all flex items-start gap-3 group cursor-pointer
                      ${isSelected
                          ? 'border-brand-500 bg-brand-50/10 shadow-sm'
                          : 'border-zinc-200 bg-white hover:border-zinc-300'
                        }`}
                    >
                      <Mail
                        size={18}
                        className={`shrink-0 mt-0.5 ${isSelected ? 'text-brand-600' : 'text-zinc-400'}`}
                      />
                      <div className="min-w-0 flex-1 pr-4">
                        <p className="text-xs font-semibold text-zinc-900 truncate">
                          {et.name}
                        </p>
                        <p className="text-[10px] text-zinc-500 truncate mt-1">
                          Subject: {et.subject}
                        </p>
                      </div>

                      {/* Checkmark badge */}
                      {isSelected && (
                        <div className="absolute top-3 right-3 w-4 h-4 bg-brand-600 rounded-full flex items-center justify-center">
                          <Check size={9} strokeWidth={4.5} className="text-white" />
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </section>

          {/* ── Error + Submit ── */}
          {error && (
            <p className="text-sm text-red-600 font-medium px-1">{error}</p>
          )}


        </form>
      </main>
    </div>
  )
}
