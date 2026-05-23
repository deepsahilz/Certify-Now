import { X, Users, Mail, ChevronRight } from 'lucide-react'

export default function IssueDocsModal({
  isOpen,
  onClose,
  selectedMethod,
  setSelectedMethod,
  docTemplates,
  selectedDocId,
  setSelectedDocId,
  loadingDocTemplates,
  handleContinue
}) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl border border-zinc-200 shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100 bg-zinc-50/50">
          <div>
            <h3 className="text-lg font-bold text-zinc-900 leading-tight">Issue Credentials</h3>
            <p className="text-xs text-zinc-500 mt-0.5">Configure recipient format and template blueprint.</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          {/* Method selection */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-zinc-500 uppercase tracking-wide">Recipient Add Method</span>
            <div className="grid grid-cols-2 gap-3">
              {/* Manual Entry */}
              <button
                onClick={() => setSelectedMethod('manual')}
                className={`flex items-center justify-center gap-2 border-2 py-3 px-4 rounded-xl text-sm font-semibold transition-all
                    ${selectedMethod === 'manual' ? 'border-brand-500 bg-brand-50/50 text-brand-700 font-bold' : 'border-zinc-200 text-zinc-600 hover:border-zinc-300'}`}
              >
                <Users size={16} />
                Manual Add
              </button>
              {/* Excel Upload (disabled) */}
              <div className="flex items-center justify-center gap-2 border border-zinc-200 bg-zinc-50 text-zinc-400 py-3 px-4 rounded-xl text-sm font-medium cursor-not-allowed opacity-60 relative overflow-hidden group">
                <span className="absolute top-1 right-2 text-[8px] font-bold text-zinc-500 border border-zinc-200 bg-white px-1 rounded-full">Soon</span>
                <Mail size={16} />
                Excel Upload
              </div>
            </div>
          </div>

          {/* Doc Template Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="doc-select" className="block text-xs font-semibold text-zinc-500 uppercase tracking-wide">Doc Template</label>
            {loadingDocTemplates ? (
              <div className="h-10 bg-zinc-100 animate-pulse rounded-lg" />
            ) : (
              <select
                id="doc-select"
                value={selectedDocId}
                onChange={(e) => setSelectedDocId(e.target.value)}
                className="input-default w-full bg-white appearance-none cursor-pointer"
              >
                <option value="" disabled>Select a doc template blueprint...</option>
                {docTemplates.map((dt) => (
                  <option key={dt.id} value={dt.id}>
                    {dt.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-zinc-100 bg-zinc-50/50">
          <button onClick={onClose} className="btn-secondary px-5 py-2 text-sm font-semibold">Cancel</button>
          <button
            onClick={handleContinue}
            disabled={!selectedDocId || selectedMethod !== 'manual'}
            className="flex items-center gap-1.5 bg-brand-600 text-white rounded-full px-5 py-2 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
