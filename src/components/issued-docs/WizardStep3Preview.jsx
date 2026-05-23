import { ChevronLeft, ChevronRight, PenTool, Users, Loader2, FileCheck } from 'lucide-react'
import CertificatePreview from '@/components/CertificatePreview'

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
  )
}
