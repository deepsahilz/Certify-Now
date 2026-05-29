'use client'

import { useEffect, useState, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Loader2 } from 'lucide-react'
import api from '@/lib/axios'

import IssueDocsModal from '@/components/issued-docs/IssueDocsModal'
import WizardStep2Recipients from '@/components/issued-docs/WizardStep2Recipients'
import WizardStep3Preview from '@/components/issued-docs/WizardStep3Preview'

function NewIssueDocsPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const docTemplateId = searchParams.get('docTemplateId')
  const methodParam = searchParams.get('method')

  const startedFromParams = useRef(!!docTemplateId)

  // Wizard Step State: 1 (Setup) | 2 (Recipients Builder) | 3 (Preview & Issue)
  const [step, setStep] = useState(docTemplateId ? 2 : 1)

  // Tab State: 'cert' | 'email'
  const [activeTab, setActiveTab] = useState('cert')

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
          .map(d => api.post('/api/issued-docs/send', { issuedDocId: d.id }))
        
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
        className="flex items-center gap-1.5 text-sm font-semibold text-zinc-500 hover:text-zinc-900 transition-colors mb-6 self-start"
        disabled={saving}
      >
        <ArrowLeft size={15} />
        {step === 1 ? 'Cancel' : step === 2 && startedFromParams.current ? 'Cancel Issuing' : 'Back'}
      </button>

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
          activeTab={activeTab}
          setActiveTab={setActiveTab}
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
