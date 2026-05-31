import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Loader2, Mail } from 'lucide-react'
import CertificatePreview from '@/components/CertificatePreview'
import api from '@/lib/axios'

const defaultSystemTemplate = {
  subject: 'Your certificate for [event_name]',
  body: `Hi [recipient_name],

Congratulations! You have successfully completed [event_name].

Please find your certificate attached to this email.

Best regards,
CertifyNow Team`
}

const resolvePlaceholders = (text, recipient, docTemplate) => {
  if (!text) return ''
  let resolved = text
    .replaceAll('[recipient_name]', recipient.name || '')
    .replaceAll('[recipient_email]', recipient.email || '')
    .replaceAll('[event_name]', docTemplate?.name || '')

  // Replace custom dynamic fields if any
  if (recipient.customValues) {
    Object.entries(recipient.customValues).forEach(([key, val]) => {
      if (key) {
        resolved = resolved.replaceAll(key, val || '')
      }
    })
  }
  return resolved
}

export default function WizardStep3Preview({
  docTemplate,
  recipients,
  previewIndex,
  setPreviewIndex,
  submitError,
  saving,
  handleIssueSubmit,
  goBack
}) {
  const [smtpSettings, setSmtpSettings] = useState(null)

  useEffect(() => {
    api.get('/api/settings/email')
      .then((res) => {
        if (res.data && res.data.fromEmail) {
          setSmtpSettings(res.data)
        }
      })
      .catch((err) => console.error(err))
  }, [])
  return (
    <section className="flex-1 flex flex-col gap-5">
      {/* Header */}
      {/* <div className="mb-4">
        <h3 className="text-2xl font-bold text-zinc-900">Preview Credentials</h3>
        <p className="text-sm text-zinc-500 mt-1">Review the live certificate rendering and email dispatch formatting side-by-side.</p>
      </div> */}

      {/* Recipient Pagination Switcher & Errors */}
      <div className="flex flex-col  gap-4 w-full mb-2">
        {submitError && (
          <div className="w-full max-w-xl bg-red-50 border border-red-100 text-red-700 rounded-xl px-4 py-3 text-xs font-semibold leading-relaxed text-center">
            {submitError}
          </div>
        )}

        <div className='flex items-center gap-3 '>
          <span className="text-zinc-700 font-bold -mb-1 uppercase tracking-wider text-[10px]">Preview for</span>
          <div className="flex items-center gap-3 bg-white border border-zinc-200 rounded-full px-3 py-1 ">
            <button
              onClick={() => setPreviewIndex((prev) => Math.max(0, prev - 1))}
              disabled={previewIndex === 0}
              className="p-1 rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer animate-none"
              title="Previous Recipient"
            >
              <ChevronLeft size={16} />
            </button>

            <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
              <select
                value={previewIndex}
                onChange={(e) => setPreviewIndex(Number(e.target.value))}
                className="text-xs font-bold text-zinc-800 bg-zinc-50 border border-zinc-200 rounded-lg px-2 py-0.5 focus:outline-none cursor-pointer hover:bg-zinc-100/50"
              >
                {recipients.map((r, i) => (
                  <option key={r.id} value={i}>
                    {r.name || `Recipient ${i + 1}`}
                  </option>
                ))}
              </select>
              <span className="text-zinc-400 font-bold uppercase tracking-wider text-[10px]">
                of {recipients.length}
              </span>
            </div>

            <button
              onClick={() => setPreviewIndex((prev) => Math.min(recipients.length - 1, prev + 1))}
              disabled={previewIndex === recipients.length - 1}
              className="p-1 rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer animate-none"
              title="Next Recipient"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Preview Grid */}
      <div className="grid grid-cols-1  lg:grid-cols-12 gap-8 items-start">
        {/* Column 1: Certificate Preview */}
        <div className="space-y-4 flex flex-col items-center w-full lg:col-span-7">
          <span className="block text-xs font-bold text-zinc-600 uppercase tracking-wider self-start">Certificate Preview</span>
          {docTemplate?.designTemplate && (
            <CertificatePreview
              assetPath={docTemplate.designTemplate.assetPath}
              fields={docTemplate.designTemplate.fields || []}
              recipient={recipients[previewIndex]}
              originalWidth={docTemplate.designTemplate.width}
              originalHeight={docTemplate.designTemplate.height}
            />
          )}
        </div>

        {/* Column 2: Email Preview */}
        <div className="space-y-4 flex flex-col items-center w-full lg:col-span-5">
          <span className="block text-xs font-bold text-zinc-600 uppercase tracking-wider self-start">Email Preview</span>
          <div className="w-full border border-zinc-200 bg-white rounded-2xl overflow-hidden shadow-sm flex flex-col h-[480px]">
            {/* Email client header */}
            <div className="bg-zinc-50 border-b border-zinc-200 px-4 py-3.5 space-y-2 shrink-0">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 inline-block"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 inline-block"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 inline-block"></span>
              </div>

              <div className="grid grid-cols-12 gap-1 text-xs">
                <span className="col-span-2 text-zinc-400 font-bold uppercase tracking-wide">From:</span>
                <span className="col-span-10 text-zinc-700 font-semibold truncate">
                  {smtpSettings?.fromEmail ? (
                    <>
                      {smtpSettings.fromName} <span className="text-zinc-400 font-normal">&lt;{smtpSettings.fromEmail}&gt;</span>
                    </>
                  ) : (
                    <>
                      CertifyNow Team <span className="text-zinc-400 font-normal">&lt;no-reply@certifynow.com&gt;</span>
                    </>
                  )}
                </span>
              </div>
              <div className="grid grid-cols-12 gap-1 text-xs">
                <span className="col-span-2 text-zinc-400 font-bold uppercase tracking-wide">To:</span>
                <span className="col-span-10 text-zinc-700 truncate font-semibold">
                  {recipients[previewIndex]?.name || 'Recipient'} &lt;{recipients[previewIndex]?.email || 'recipient@email.com'}&gt;
                </span>
              </div>
              <div className="grid grid-cols-12 gap-1 text-xs border-t border-zinc-150 pt-2.5 mt-2">
                <span className="col-span-2 text-zinc-400 font-bold uppercase tracking-wide">Subject:</span>
                <span className="col-span-10 text-zinc-900 font-bold truncate">
                  {resolvePlaceholders(
                    docTemplate?.emailTemplate?.subject || defaultSystemTemplate.subject,
                    recipients[previewIndex],
                    docTemplate
                  )}
                </span>
              </div>
            </div>

            {/* Email client body */}
            <div className="flex-1 p-5 overflow-y-auto bg-white font-sans text-sm text-zinc-900 leading-relaxed space-y-4">
              <div className="whitespace-pre-line">
                {resolvePlaceholders(
                  docTemplate?.emailTemplate?.body || defaultSystemTemplate.body,
                  recipients[previewIndex],
                  docTemplate
                )}
              </div>

              {/* Attachment */}
              <div className="border border-zinc-200 rounded-xl p-3 flex items-center justify-between mt-8 bg-zinc-50/50">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 bg-brand-50 border border-brand-100 rounded-lg flex items-center justify-center text-brand-600 shrink-0">
                    <Mail size={14} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-zinc-900 truncate">certificate.pdf</p>
                    <p className="text-[10px] text-zinc-400">1.2 MB</p>
                  </div>
                </div>
                <span className="text-[10px] bg-zinc-100 text-zinc-500 px-2 py-0.5 rounded-full font-medium shrink-0">
                  Attachment
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>


    </section>
  )
}