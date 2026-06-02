'use client'

import { useEffect, useState, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, ArrowRight, Loader2 } from 'lucide-react'
import api from '@/lib/axios'

import IssueDocsModal from '@/components/issued-docs/IssueDocsModal'
import WizardStep2Recipients from '@/components/issued-docs/WizardStep2Recipients'
import WizardStep3Preview from '@/components/issued-docs/WizardStep3Preview'
import ConfirmModal from '@/components/ConfirmModal'

function generateIdFromConfig(idField) {
  if (!idField) return ''
  const prefix = idField.idPrefix || ''
  const len = idField.idLength ?? 8
  const isNumeric = idField.idType === 'numeric'
  const chars = isNumeric ? '0123456789' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let suffix = ''
  for (let i = 0; i < len; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return (prefix + suffix).toUpperCase()
}

function NewIssueDocsPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const docTemplateId = searchParams.get('docTemplateId')
  const methodParam = searchParams.get('method')

  const startedFromParams = useRef(!!docTemplateId)

  // Wizard Step State: 1 (Setup) | 2 (Recipients Builder) | 3 (Preview & Issue)
  const [step, setStep] = useState(docTemplateId ? 2 : 1)

  // Doc template details state
  const [docTemplate, setDocTemplate] = useState(null)
  const [loadingDoc, setLoadingDoc] = useState(!!docTemplateId)

  // Step 1 configuration states
  const [docTemplates, setDocTemplates] = useState([])
  const [loadingDocTemplates, setLoadingDocTemplates] = useState(false)
  const [selectedMethod, setSelectedMethod] = useState(methodParam || 'manual')
  const [selectedDocId, setSelectedDocId] = useState('')

  // Recipient entry state
  const [recipients, setRecipients] = useState([])
  const [customKeys, setCustomKeys] = useState([]) // unique placeholders other than [name]/[email]

  // Preview index state (Step 3)
  const [previewIndex, setPreviewIndex] = useState(0)

  // Submit / Saving state
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [showSmtpMissingModal, setShowSmtpMissingModal] = useState(false)
  const [smtpConfigured, setSmtpConfigured] = useState(false)
  const [loadingSmtpCheck, setLoadingSmtpCheck] = useState(true)

  // Fetch doc templates list if starting at Step 1
  useEffect(() => {
    if (!docTemplateId) {
      setLoadingDocTemplates(true)
      api.get('/api/doc-templates')
        .then((res) => {
          setDocTemplates(Array.isArray(res.data) ? res.data : [])
          setLoadingDocTemplates(false)
        })
        .catch(() => setLoadingDocTemplates(false))
    }
  }, [docTemplateId])

  // Check SMTP connection configuration
  useEffect(() => {
    api.get('/api/settings/email')
      .then((res) => {
        console.log('[DEBUG] SMTP settings response:', res.data)
        if (res.data && res.data.host) {
          setSmtpConfigured(true)
        } else {
          setSmtpConfigured(false)
        }
        setLoadingSmtpCheck(false)
      })
      .catch((err) => {
        console.error('[DEBUG] SMTP settings check failed:', err)
        setSmtpConfigured(false)
        setLoadingSmtpCheck(false)
      })
  }, [])

  // Fetch doc template details on load / template change
  useEffect(() => {
    if (!docTemplateId && step === 1) {
      setLoadingDoc(false)
      return
    }

    const targetId = docTemplateId || selectedDocId
    if (!targetId || docTemplate?.id === targetId) return

    setLoadingDoc(true)
    api.get(`/api/doc-templates/${targetId}`)
      .then((res) => {
        const template = res.data
        setDocTemplate(template)

        // Analyze linked design fields to get custom placeholder keys
        const fields = template.designTemplate?.fields || []
        const keys = Array.from(new Set(
          fields
            .map(f => f.key)
            .filter(k => k && k !== '[name]' && k !== '[email]' && k !== '[id]')
        ))
        setCustomKeys(keys)

        const idField = fields.find(f => f.key === '[id]')

        // Initialize recipient list with 1 empty row
        setRecipients([{
          id: crypto.randomUUID(),
          name: '',
          email: '',
          customValues: {
            ...keys.reduce((acc, k) => ({ ...acc, [k]: '' }), {}),
            ...(idField ? { '[id]': generateIdFromConfig(idField) } : {})
          }
        }])

        setLoadingDoc(false)
      })
      .catch(() => {
        alert('Failed to load event template details.')
        router.push('/issued-docs')
      })
  }, [docTemplateId, selectedDocId, step, router])

  // Navigation handlers
  function goBack() {
    if (step === 3) {
      setStep(2)
      setSubmitError(null)
    } else if (step === 2) {
      if (startedFromParams.current) {
        router.push('/issued-docs')
      } else {
        setStep(1)
      }
    } else {
      router.push('/issued-docs')
    }
  }

  // Validate Step 2 recipient entries
  function nextStep() {
    let hasError = false
    const validated = recipients.map((r) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      const emailTrimmed = r.email.trim()
      const emailInvalid = emailTrimmed !== '' && !emailRegex.test(emailTrimmed)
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

    setStep(3)
    setPreviewIndex(0) // reset preview index to first item
  }

  // Row management for manual entry
  function addRecipientRow() {
    const fields = docTemplate?.designTemplate?.fields || []
    const idField = fields.find(f => f.key === '[id]')
    setRecipients([
      ...recipients,
      {
        id: crypto.randomUUID(),
        name: '',
        email: '',
        customValues: {
          ...customKeys.reduce((acc, k) => ({ ...acc, [k]: '' }), {}),
          ...(idField ? { '[id]': generateIdFromConfig(idField) } : {})
        }
      }
    ])
  }

  // Remove recipient row
  function removeRecipientRow(id) {
    if (recipients.length === 1) {
      const fields = docTemplate?.designTemplate?.fields || []
      const idField = fields.find(f => f.key === '[id]')
      setRecipients([{
        id: crypto.randomUUID(),
        name: '',
        email: '',
        customValues: {
          ...customKeys.reduce((acc, k) => ({ ...acc, [k]: '' }), {}),
          ...(idField ? { '[id]': generateIdFromConfig(idField) } : {})
        }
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

  // Update custom field value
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
  async function handleIssueSubmit(shouldEmail) {
    setSaving(shouldEmail ? 'email' : 'generate')
    setSubmitError(null)

    // Map recipient structures to API schema
    const formattedRecipients = recipients.map((r) => {
      const valuesMap = {
        '[name]': r.name.trim(),
        '[email]': r.email.trim(),
        ...customKeys.reduce((acc, k) => ({ ...acc, [k]: r.customValues[k]?.trim() || '' }), {})
      }

      if (r.customValues['[id]']) {
        valuesMap['[id]'] = r.customValues['[id]']
      }

      return {
        recipientName: r.name.trim(),
        recipientEmail: r.email.trim(),
        values: valuesMap
      }
    })

    try {
      const res = await api.post('/api/issued-docs', {
        docTemplateId: docTemplateId || selectedDocId,
        recipients: formattedRecipients
      })

      if (shouldEmail) {
        const createdDocs = res.data.docs || []
        // Send email only to recipients with non-empty emails
        const sendPromises = createdDocs
          .filter(d => d.recipientEmail && d.recipientEmail.trim() !== '')
          .map(d => api.post('/api/issued-docs/send', { issuedDocId: d.id }, { timeout: 60000 }))

        if (sendPromises.length > 0) {
          const results = await Promise.allSettled(sendPromises)
          const failures = results.filter(r => r.status === 'rejected')
          if (failures.length > 0) {
            const errorMsgs = new Set()
            failures.forEach((f) => {
              const msg = f.reason?.response?.data?.error ?? f.reason?.message ?? 'Unknown email dispatch error'
              errorMsgs.add(msg)
            })
            const errorList = Array.from(errorMsgs).join('\n• ')
            alert(`Failed to send emails:\n• ${errorList}\n\nYou can review or retry them from the dashboard.`)
          }
        }
      }

      router.push('/issued-docs')
    } catch (err) {
      setSubmitError(err?.response?.data?.error ?? 'Failed to issue certificates. Please try again.')
      setSaving(false)
    }
  }

  async function handleConfirmIssue() {
    await handleIssueSubmit(true)
    setShowConfirmModal(false)
  }

  async function handleConfirmGenerateOnly() {
    await handleIssueSubmit(false)
    setShowSmtpMissingModal(false)
  }

  if (loadingDoc) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 size={32} className="animate-spin text-brand-600" />
        <p className="text-sm text-zinc-500 font-semibold">Loading event template metadata...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-100">
      {/* Top Bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-zinc-200 px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={goBack}
            className="p-1.5 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer text-zinc-500 hover:text-zinc-900 disabled:opacity-50 shrink-0"
            disabled={saving}
            title={step === 1 ? 'Cancel' : step === 2 && startedFromParams.current ? 'Cancel Issuing' : 'Back'}
          >
            <ChevronLeft size={20} />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-zinc-900 leading-tight truncate">
              {step === 1 ? 'Issue Credentials' : step === 2 ? 'Add Recipients' : 'Preview Documents'}
            </h1>
            <p className="text-xs text-zinc-500 font-medium truncate max-w-[150px] sm:max-w-none">
              {step === 1
                ? 'Configure recipient format and blueprint.'
                : step === 2
                  ? `Template: ${docTemplate?.name || ''}`
                  : `Template: ${docTemplate?.name || ''} · ${recipients.length} certificates`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {step === 2 && (
            <button
              onClick={nextStep}
              className="flex items-center gap-1.5 sm:gap-2 bg-brand-600 text-white rounded-full px-4 sm:px-5 py-2 text-sm font-medium hover:bg-brand-700 transition-all shadow-sm cursor-pointer shrink-0"
            >
              <span className="hidden sm:inline">Next: Preview</span>
              <span className="sm:hidden">Next</span>
              <ArrowRight size={14} />
            </button>
          )}
          {step === 3 && (
            <>
              <button
                onClick={() => handleIssueSubmit(false)}
                disabled={!!saving}
                className="flex items-center gap-1.5 sm:gap-2 bg-white text-zinc-700 border border-zinc-200 rounded-full px-4 sm:px-5 py-2 text-sm font-medium hover:bg-zinc-50 transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer shrink-0"
              >
                {saving === 'generate' && <Loader2 size={14} className="animate-spin" />}
                <span className="hidden sm:inline">Generate Only</span>
                <span className="sm:hidden">Generate</span>
              </button>
              <button
                onClick={() => {
                  if (!smtpConfigured) {
                    setShowSmtpMissingModal(true)
                  } else {
                    setShowConfirmModal(true)
                  }
                }}
                disabled={!!saving}
                className="flex items-center gap-1.5 sm:gap-2 bg-brand-600 text-white rounded-full px-4 sm:px-5 py-2 text-sm font-medium hover:bg-brand-700 transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer shrink-0"
              >
                {saving === 'email' && <Loader2 size={14} className="animate-spin" />}
                <span className="hidden sm:inline">Issue & Send</span>
                <span className="sm:hidden">Issue</span>
              </button>
            </>
          )}
        </div>
      </div>

      <main className="px-4 sm:px-10 py-4 sm:py-5 w-full mx-auto flex-1 flex flex-col">
        {/* ── STEP 1: CONFIGURE ISSUING (FALLBACK MODAL) ── */}
        {step === 1 && (
          <IssueDocsModal
            isOpen={true}
            onClose={() => router.push('/issued-docs')}
            selectedMethod={selectedMethod}
            setSelectedMethod={setSelectedMethod}
            docTemplates={docTemplates}
            selectedDocId={selectedDocId}
            setSelectedDocId={setSelectedDocId}
            loadingDocTemplates={loadingDocTemplates}
            smtpConfigured={smtpConfigured}
            loadingSmtpCheck={loadingSmtpCheck}
            handleContinue={() => {
              if (selectedDocId) setStep(2)
            }}
          />
        )}

        {/* ── STEP 2: MANUAL RECIPIENT TABLE ── */}
        {step === 2 && (
          <WizardStep2Recipients
            docTemplate={docTemplate}
            recipients={recipients}
            customKeys={customKeys}
            addRecipientRow={addRecipientRow}
            updateRecipientField={updateRecipientField}
            updateRecipientCustomField={updateRecipientCustomField}
            removeRecipientRow={removeRecipientRow}
            nextStep={nextStep}
          />
        )}

        {/* ── STEP 3: PREVIEW & REVIEW ── */}
        {step === 3 && (
          <WizardStep3Preview
            docTemplate={docTemplate}
            recipients={recipients}
            previewIndex={previewIndex}
            setPreviewIndex={setPreviewIndex}
            submitError={submitError}
            saving={saving}
            handleIssueSubmit={handleIssueSubmit}
            goBack={goBack}
          />
        )}
      </main>

      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmIssue}
        title="Issue & Send Credentials"
        message={`Are you sure you want to issue and send certificates for ${recipients.length} recipient${recipients.length === 1 ? '' : 's'}? This will generate the final PDF document credentials and dispatch emails immediately.`}
        confirmText="Issue & Send"
        cancelText="Cancel"
        loading={saving === 'email'}
        variant="brand"
      />

      <ConfirmModal
        isOpen={showSmtpMissingModal}
        onClose={() => setShowSmtpMissingModal(false)}
        onConfirm={handleConfirmGenerateOnly}
        title="SMTP Credentials Missing"
        message="Your SMTP email connection settings have not been configured yet. Without an email connection, certificates cannot be sent. Would you like to proceed with generating the certificates only (without sending emails)?"
        confirmText="Generate Only"
        cancelText="Cancel"
        loading={saving === 'generate'}
        variant="warning"
      />
    </div>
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
