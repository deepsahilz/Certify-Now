import { ChevronLeft, ChevronRight, PenTool, Users, Loader2, FileCheck, Mail } from 'lucide-react'
import CertificatePreview from '@/components/CertificatePreview'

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
  activeTab,
  setActiveTab,
  docTemplate,
  recipients,
  previewIndex,
  setPreviewIndex,
  submitError,
  saving,
  handleIssueSubmit,
  goBack
}) {
  return (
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
            className={`py-3 text-sm font-bold border-b-2 transition-all relative cursor-pointer
              ${activeTab === 'cert'
                ? 'border-brand-600 text-brand-700 font-extrabold'
                : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
          >
            Certificate Preview
          </button>
          <button
            onClick={() => setActiveTab('email')}
            className={`py-3 text-sm font-bold border-b-2 transition-all relative cursor-pointer
              ${activeTab === 'email'
                ? 'border-brand-600 text-brand-700 font-extrabold'
                : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
          >
            Email Preview
          </button>
        </div>
      </div>

      {/* Tab Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start flex-1">
        {/* Live Renderer Pane */}
        <div className="lg:col-span-2 space-y-6 flex flex-col items-center w-full">
          {activeTab === 'cert' && docTemplate?.designTemplate && (
            <CertificatePreview
              assetPath={docTemplate.designTemplate.assetPath}
              fields={docTemplate.designTemplate.fields || []}
              recipient={recipients[previewIndex]}
              originalWidth={docTemplate.designTemplate.width}
              originalHeight={docTemplate.designTemplate.height}
            />
          )}

          {activeTab === 'email' && (
            <div className="w-full max-w-[650px] border border-zinc-200 bg-white rounded-2xl overflow-hidden shadow-sm flex flex-col h-[480px]">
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
                    CertifyNow Team <span className="text-zinc-400 font-normal">&lt;no-reply@certifynow.com&gt;</span>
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
          )}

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

          {/* Template Info Card */}
        </div>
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

          <div className="pt-4 border-t border-zinc-100 flex flex-col gap-2.5">
            <button
              onClick={() => handleIssueSubmit(true)}
              disabled={!!saving}
              className="flex items-center justify-center gap-2 bg-brand-600 text-white rounded-full py-2.5 text-sm font-semibold hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {saving === 'email' ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Sending Emails…
                </>
              ) : (
                <>
                  <Mail size={15} />
                  Issue & Send Emails
                </>
              )}
            </button>

            <button
              onClick={() => handleIssueSubmit(false)}
              disabled={!!saving}
              className="flex items-center justify-center gap-2 bg-white text-zinc-700 border border-zinc-200 rounded-full py-2.5 text-sm font-semibold hover:bg-zinc-50 transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {saving === 'generate' ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Generating…
                </>
              ) : (
                <>
                  <FileCheck size={15} />
                  Generate Only (No Emails)
                </>
              )}
            </button>

            <button
              onClick={goBack}
              disabled={!!saving}
              className="btn-secondary py-2.5 text-sm font-semibold cursor-pointer"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}