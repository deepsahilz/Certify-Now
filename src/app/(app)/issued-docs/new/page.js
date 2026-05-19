'use client'

import { useEffect, useState, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check, FileCheck, Mail, PenTool, Plus, Trash2, Users, Loader2, ChevronLeft, ChevronRight } from 'lucide-react'
import api from '@/lib/axios'

// ── CERTIFICATE PREVIEW LAYER ──
function CertificatePreview({ assetPath, fields, recipient, originalWidth, originalHeight }) {
  const canvasRef = useRef(null)
  const fabricRef = useRef(null)
  const [loading, setLoading] = useState(true)
  const [dimensions, setDimensions] = useState({ width: 650, height: 400 })

  // 1. Initialize Fabric canvas & render PDF background
  useEffect(() => {
    let cancelled = false

    async function initCanvas() {
      setLoading(true)
      const [{ Canvas, Image: FabricImage, Textbox }] = await Promise.all([
        import('fabric'),
      ])
      const pdfjsLib = await import('pdfjs-dist')
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`

      // Get signed URL of design PDF asset
      const sigRes = await api.get(`/api/templates/asset-url?path=${encodeURIComponent(assetPath)}`)
      const { url } = sigRes.data

      const pdfDoc = await pdfjsLib.getDocument(url).promise
      const page = await pdfDoc.getPage(1)

      // Fit preview canvas within container width (max 650px)
      const targetWidth = Math.min(window.innerWidth - 80, 650)
      const baseViewport = page.getViewport({ scale: 1 })
      const currentScale = targetWidth / baseViewport.width
      const viewport = page.getViewport({ scale: currentScale })

      if (cancelled) {
        pdfDoc.destroy()
        return
      }

      const w = viewport.width
      const h = viewport.height
      setDimensions({ width: w, height: h })

      // Create high-res offscreen rendering of PDF
      const renderMultiplier = 2.5
      const highResViewport = page.getViewport({ scale: currentScale * renderMultiplier })

      const offscreen = document.createElement('canvas')
      offscreen.width = highResViewport.width
      offscreen.height = highResViewport.height

      const context = offscreen.getContext('2d')
      context.imageSmoothingEnabled = true
      context.imageSmoothingQuality = 'high'

      await page.render({
        canvasContext: context,
        viewport: highResViewport,
      }).promise

      if (cancelled) return

      // Create Fabric Canvas
      const fc = new Canvas(canvasRef.current, {
        width: w,
        height: h,
        selection: false,
        interactive: false
      })
      fabricRef.current = fc

      // Set background PDF image
      const bgImage = await FabricImage.fromURL(offscreen.toDataURL())
      bgImage.set({ selectable: false, evented: false, originX: 'left', originY: 'top', left: 0, top: 0 })
      bgImage.scaleToWidth(w)
      bgImage.scaleToHeight(h)
      fc.backgroundImage = bgImage

      // Calculate layout scale relative to original editor dimensions
      const scaleFactor = originalWidth ? w / originalWidth : 1

      // Add fields as read-only Textboxes
      fields.forEach((field) => {
        let displayText = field.key
        if (displayText === '[name]') displayText = recipient.name
        else if (displayText === '[email]') displayText = recipient.email
        else {
          displayText = recipient.customValues?.[field.key] || field.key
        }

        const text = new Textbox(displayText, {
          left: field.x * scaleFactor,
          top: field.y * scaleFactor,
          width: field.width * scaleFactor,
          fontSize: (field.fontSize ?? 24) * scaleFactor,
          fontFamily: field.fontFamily ?? 'OpenAISans',
          fill: field.color ?? '#111827',
          fontWeight: field.fontWeight ?? 'normal',
          textAlign: field.align ?? 'left',
          selectable: false,
          evented: false,
          editable: false,
          data: { fieldKey: field.key }
        })
        fc.add(text)
      })

      fc.renderAll()
      if (!cancelled) setLoading(false)
    }

    initCanvas().catch((err) => {
      console.error('Fabric preview canvas failed to load:', err)
      setLoading(false)
    })

    return () => {
      cancelled = true
      if (fabricRef.current) {
        fabricRef.current.dispose()
        fabricRef.current = null
      }
    }
  }, [assetPath, fields, originalWidth])

  // 2. Update text values when recipient changes
  useEffect(() => {
    if (!fabricRef.current || loading) return

    const objects = fabricRef.current.getObjects()
    objects.forEach((obj) => {
      const fieldKey = obj.data?.fieldKey
      if (fieldKey) {
        let displayText = fieldKey
        if (displayText === '[name]') displayText = recipient.name
        else if (displayText === '[email]') displayText = recipient.email
        else {
          displayText = recipient.customValues?.[fieldKey] || fieldKey
        }
        obj.set('text', displayText)
      }
    })

    fabricRef.current.renderAll()
  }, [recipient, loading])

  return (
    <div
      className="relative shadow-xl rounded-xl overflow-hidden bg-white border border-zinc-200 mx-auto select-none"
      style={{
        width: dimensions.width,
        height: dimensions.height,
        minWidth: dimensions.width,
        minHeight: dimensions.height
      }}
    >
      {loading && (
        <div className="absolute inset-0 bg-zinc-50 flex flex-col items-center justify-center gap-3 z-10">
          <Loader2 className="animate-spin text-brand-600" size={28} />
          <p className="text-xs text-zinc-500 font-semibold">Rendering certificate preview...</p>
        </div>
      )}
      <canvas ref={canvasRef} />
    </div>
  )
}

function NewIssueDocsPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const docTemplateId = searchParams.get('docTemplateId')
  const methodParam = searchParams.get('method')

  // Wizard Step State: 3 (Recipients Builder) | 4 (Preview & Issue)
  const [step, setStep] = useState(3)

  // Tab State: 'cert' | 'email'
  const [activeTab, setActiveTab] = useState('cert')

  // Doc template details state
  const [docTemplate, setDocTemplate] = useState(null)
  const [loadingDoc, setLoadingDoc] = useState(true)

  // Recipient entry state
  const [recipients, setRecipients] = useState([])
  const [customKeys, setCustomKeys] = useState([]) // unique placeholders other than [name]/[email]

  // Preview index state (Step 4)
  const [previewIndex, setPreviewIndex] = useState(0)

  // Submit / Saving state
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  // Fetch doc template on load
  useEffect(() => {
    if (!docTemplateId) {
      router.push('/issued-docs')
      return
    }

    setLoadingDoc(true)
    api.get(`/api/doc-templates/${docTemplateId}`)
      .then((res) => {
        const template = res.data
        setDocTemplate(template)

        // Analyze linked design fields to get custom placeholder keys
        const fields = template.designTemplate?.fields || []
        const keys = Array.from(new Set(
          fields
            .map(f => f.key)
            .filter(k => k && k !== '[name]' && k !== '[email]')
        ))
        setCustomKeys(keys)

        // Initialize recipient list with 1 empty row
        setRecipients([{
          id: crypto.randomUUID(),
          name: '',
          email: '',
          customValues: keys.reduce((acc, k) => ({ ...acc, [k]: '' }), {})
        }])

        setLoadingDoc(false)
      })
      .catch(() => {
        alert('Failed to load doc template details.')
        router.push('/issued-docs')
      })
  }, [docTemplateId, router])

  // Navigation handlers
  function goBack() {
    if (step > 3) {
      setStep(step - 1)
      setSubmitError(null)
    } else {
      router.push('/issued-docs')
    }
  }

  // Validate Step 3 recipient entries
  function nextStep3() {
    let hasError = false
    const validated = recipients.map((r) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      const emailInvalid = !r.email.trim() || !emailRegex.test(r.email.trim())
      const nameInvalid = !r.name.trim()

      if (emailInvalid || nameInvalid) hasError = true

      return {
        ...r,
        error: {
          name: nameInvalid ? 'Name is required' : null,
          email: emailInvalid ? 'Valid email is required' : null
        }
      }
    })

    if (hasError) {
      setRecipients(validated)
      return
    }

    setStep(4)
    setPreviewIndex(0) // reset preview index to first item
  }

  // Row management for manual entry
  function addRecipientRow() {
    setRecipients([
      ...recipients,
      {
        id: crypto.randomUUID(),
        name: '',
        email: '',
        customValues: customKeys.reduce((acc, k) => ({ ...acc, [k]: '' }), {})
      }
    ])
  }

  // Remove recipient row
  function removeRecipientRow(id) {
    if (recipients.length === 1) {
      setRecipients([{
        id: crypto.randomUUID(),
        name: '',
        email: '',
        customValues: customKeys.reduce((acc, k) => ({ ...acc, [k]: '' }), {})
      }])
      return
    }
    setRecipients(recipients.filter(r => r.id !== id))
  }

  function updateRecipientField(id, field, value) {
    setRecipients(recipients.map((r) => {
      if (r.id !== id) return r
      return {
        ...r,
        [field]: value,
        error: { ...r.error, [field]: null }
      }
    }))
  }

  function updateRecipientCustomField(id, key, value) {
    setRecipients(recipients.map((r) => {
      if (r.id !== id) return r
      return {
        ...r,
        customValues: {
          ...r.customValues,
          [key]: value
        }
      }
    }))
  }

  // Issue Certificates API submit
  async function handleIssueSubmit() {
    setSaving(true)
    setSubmitError(null)

    // Map recipient structures to API schema
    const formattedRecipients = recipients.map((r) => {
      const valuesMap = {
        '[name]': r.name.trim(),
        '[email]': r.email.trim(),
        ...customKeys.reduce((acc, k) => ({ ...acc, [k]: r.customValues[k]?.trim() || '' }), {})
      }

      return {
        recipientName: r.name.trim(),
        recipientEmail: r.email.trim(),
        values: valuesMap
      }
    })

    try {
      await api.post('/api/issued-docs', {
        docTemplateId,
        recipients: formattedRecipients
      })
      router.push('/issued-docs')
    } catch (err) {
      setSubmitError(err?.response?.data?.error ?? 'Failed to issue certificates. Please try again.')
      setSaving(false)
    }
  }

  if (loadingDoc) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 size={32} className="animate-spin text-brand-600" />
        <p className="text-sm text-zinc-500 font-semibold">Loading template metadata...</p>
      </div>
    )
  }

  return (
    <main className="p-10 w-full max-w-5xl mx-auto min-h-screen flex flex-col">
      {/* Back button */}
      <button
        onClick={goBack}
        className="flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 transition-colors mb-6 self-start"
        disabled={saving}
      >
        <ArrowLeft size={15} />
        {step === 3 ? 'Cancel Issuing' : 'Back'}
      </button>

      {/* ── STEP 3: MANUAL RECIPIENT TABLE ── */}
      {step === 3 && (
        <section className="flex-1 flex flex-col">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-2xl font-bold text-zinc-900">Recipient List Builder</h3>
              <p className="text-sm text-zinc-500 mt-1">
                Enter recipient details. Column fields match dynamic values in template <strong>{docTemplate?.name}</strong>.
              </p>
            </div>
            <button
              onClick={addRecipientRow}
              className="flex items-center justify-center gap-1.5 bg-brand-50 text-brand-700 border border-brand-200 rounded-full px-4 py-2 text-xs font-semibold hover:bg-brand-100 transition-all self-start"
            >
              <Plus size={14} strokeWidth={2.5} />
              Add Recipient
            </button>
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex-1 flex flex-col">
            <div className="overflow-x-auto flex-1">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-zinc-50/70 border-b border-zinc-200 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                    <th className="py-4 px-5 w-12 text-center">#</th>
                    <th className="py-4 px-4 w-[25%]">Recipient Name <span className="text-red-500">*</span></th>
                    <th className="py-4 px-4 w-[30%]">Recipient Email <span className="text-red-500">*</span></th>

                    {/* Pre-generated custom field columns */}
                    {customKeys.map((key) => (
                      <th key={key} className="py-4 px-4">
                        {key.replace('[', '').replace(']', '')}
                      </th>
                    ))}

                    <th className="py-4 px-4 w-16 text-center">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-sm">
                  {recipients.map((r, index) => (
                    <tr key={r.id} className="hover:bg-zinc-50/20 transition-colors align-top">
                      <td className="py-4 px-5 text-center text-zinc-400 font-bold align-middle">
                        {index + 1}
                      </td>

                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          <input
                            type="text"
                            value={r.name}
                            onChange={(e) => updateRecipientField(r.id, 'name', e.target.value)}
                            placeholder="e.g. John Doe"
                            className={`input-default w-full h-9 text-sm ${r.error?.name ? 'border-red-400 focus:border-red-500' : ''}`}
                          />
                          {r.error?.name && (
                            <p className="text-[10px] text-red-500 font-medium px-1">{r.error.name}</p>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          <input
                            type="email"
                            value={r.email}
                            onChange={(e) => updateRecipientField(r.id, 'email', e.target.value)}
                            placeholder="e.g. john@example.com"
                            className={`input-default w-full h-9 text-sm ${r.error?.email ? 'border-red-400 focus:border-red-500' : ''}`}
                          />
                          {r.error?.email && (
                            <p className="text-[10px] text-red-500 font-medium px-1">{r.error.email}</p>
                          )}
                        </div>
                      </td>

                      {customKeys.map((key) => (
                        <td key={key} className="py-3 px-4">
                          <input
                            type="text"
                            value={r.customValues[key] || ''}
                            onChange={(e) => updateRecipientCustomField(r.id, key, e.target.value)}
                            placeholder={`Enter ${key.replace('[', '').replace(']', '')}`}
                            className="input-default w-full h-9 text-sm"
                          />
                        </td>
                      ))}

                      <td className="py-3 px-4 text-center align-middle">
                        <button
                          onClick={() => removeRecipientRow(r.id)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-zinc-50/70 border-t border-zinc-200 px-6 py-4 flex items-center justify-between text-xs text-zinc-500">
              <span className="font-semibold">{recipients.length} Recipient(s) ready</span>
              <span>All columns generated dynamically from Doc Template</span>
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-3">
            <button
              onClick={addRecipientRow}
              className="btn-secondary px-5 py-2.5 text-sm font-semibold"
            >
              Add Row
            </button>
            <button
              onClick={nextStep3}
              className="flex items-center gap-2 bg-brand-600 text-white rounded-full px-6 py-2.5 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20"
            >
              Next: Preview
              <ArrowRight size={15} />
            </button>
          </div>
        </section>
      )}

      {/* ── STEP 4: PREVIEW & REVIEW ── */}
      {step === 4 && (
        <section className="flex-1 flex flex-col">
          {/* Header */}
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-zinc-900">Preview Credentials</h3>
            <p className="text-sm text-zinc-500 mt-1">Review the live document rendering for each recipient before distribution.</p>
          </div>

          {/* TABS */}
          <div className="border-b border-zinc-200 mb-8 flex items-center justify-between">
            <div className="flex gap-6">
              <button
                onClick={() => setActiveTab('cert')}
                className={`py-3 text-sm font-bold border-b-2 transition-all relative
                  ${activeTab === 'cert'
                    ? 'border-brand-600 text-brand-700 font-extrabold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800'
                  }`}
              >
                Certificate Preview
              </button>
              <div className="py-3 text-sm font-semibold text-zinc-400 flex items-center gap-2 select-none relative cursor-not-allowed opacity-60">
                Email Preview
                <span className="bg-zinc-100 text-zinc-500 border border-zinc-200 text-[8px] font-bold px-1.5 py-0.5 rounded-full">
                  Soon
                </span>
              </div>
            </div>
          </div>

          {/* Tab Content Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start flex-1">
            {/* Live Certificate Renderer */}
            <div className="lg:col-span-2 space-y-6 flex flex-col items-center">
              {activeTab === 'cert' && docTemplate?.designTemplate && (
                <>
                  <CertificatePreview
                    assetPath={docTemplate.designTemplate.assetPath}
                    fields={docTemplate.designTemplate.fields || []}
                    recipient={recipients[previewIndex]}
                    originalWidth={docTemplate.designTemplate.width}
                    originalHeight={docTemplate.designTemplate.height}
                  />

                  {/* Recipient Pagination Switcher */}
                  <div className="flex items-center justify-between w-full max-w-[650px] bg-white border border-zinc-200 rounded-2xl px-5 py-3 shadow-sm">
                    <button
                      onClick={() => setPreviewIndex((prev) => Math.max(0, prev - 1))}
                      disabled={previewIndex === 0}
                      className="p-2 rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-50 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
                    >
                      <ChevronLeft size={16} />
                    </button>

                    <div className="text-center">
                      <p className="text-xs text-zinc-400 font-bold uppercase tracking-wider">Previewing Recipient</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <select
                          value={previewIndex}
                          onChange={(e) => setPreviewIndex(Number(e.target.value))}
                          className="text-sm font-bold text-zinc-900 bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-1 focus:outline-none cursor-pointer"
                        >
                          {recipients.map((r, i) => (
                            <option key={r.id} value={i}>
                              {r.name || `Recipient ${i + 1}`}
                            </option>
                          ))}
                        </select>
                        <span className="text-xs font-semibold text-zinc-500">
                          of {recipients.length}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => setPreviewIndex((prev) => Math.min(recipients.length - 1, prev + 1))}
                      disabled={previewIndex === recipients.length - 1}
                      className="p-2 rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-50 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Template Info Card */}
            <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-sm space-y-5">
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Template Details</h4>

              <div className="space-y-4 text-sm">
                <div>
                  <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Event Name</span>
                  <p className="font-semibold text-zinc-800">{docTemplate?.name}</p>
                </div>
                {docTemplate?.description && (
                  <div>
                    <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Description</span>
                    <p className="text-xs text-zinc-600 leading-relaxed mt-0.5">{docTemplate.description}</p>
                  </div>
                )}
                <div>
                  <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Design Layout</span>
                  <p className="text-xs text-brand-700 font-semibold flex items-center gap-1 mt-0.5">
                    <PenTool size={11} />
                    {docTemplate?.designTemplate?.name || 'No Design linked'}
                  </p>
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Recipient Count</span>
                  <p className="text-xs font-semibold text-zinc-800 flex items-center gap-1 mt-0.5">
                    <Users size={11} className="text-zinc-400" />
                    {recipients.length} certificates to issue
                  </p>
                </div>
              </div>

              {submitError && (
                <p className="text-xs text-red-600 font-semibold leading-relaxed">{submitError}</p>
              )}

              <div className="pt-4 border-t border-zinc-100 flex flex-col gap-2">
                <button
                  onClick={handleIssueSubmit}
                  disabled={saving}
                  className="flex items-center justify-center gap-2 bg-brand-600 text-white rounded-full py-2.5 text-sm font-semibold hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      Generating & Issuing…
                    </>
                  ) : (
                    <>
                      <FileCheck size={15} />
                      Issue Certificates
                    </>
                  )}
                </button>
                <button
                  onClick={goBack}
                  disabled={saving}
                  className="btn-secondary py-2 text-sm font-semibold"
                >
                  Go Back
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  )
}

export default function NewIssueDocsPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 size={32} className="animate-spin text-brand-600" />
        <p className="text-sm text-zinc-500 font-semibold">Loading setup...</p>
      </div>
    }>
      <NewIssueDocsPageContent />
    </Suspense>
  )
}
