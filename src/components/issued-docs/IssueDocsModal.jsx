import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Users, Mail, ChevronRight, Check, ChevronDown, AlertTriangle } from 'lucide-react'
import Modal from '@/components/Modal'

export default function IssueDocsModal({
  isOpen,
  onClose,
  selectedMethod,
  setSelectedMethod,
  docTemplates,
  selectedDocId,
  setSelectedDocId,
  loadingDocTemplates,
  smtpConfigured,
  loadingSmtpCheck,
  handleContinue
}) {
  const [isOpenDropdown, setIsOpenDropdown] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpenDropdown(false)
      }
    }
    if (isOpenDropdown) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpenDropdown])

  const selectedTemplate = docTemplates.find((dt) => dt.id === selectedDocId)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Issue Certificates"
      subtitle="Configure recipient format and event template blueprint."
      padding={false}
      maxWidth="max-w-lg"
    >
      {/* Modal Body */}
      <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
        {!loadingSmtpCheck && !smtpConfigured && (
          <div className="bg-amber-50/60 border border-amber-100 text-amber-800 rounded-xl p-3.5 text-xs leading-relaxed flex items-start gap-2.5">
            <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={14} />
            <div>
              <span className="font-bold text-[11px] uppercase tracking-wider block mb-0.5">Email Setup Missing</span>
              Custom SMTP credentials have not been configured yet. You can still generate certificates without email delivery, or set up email dispatch first in <Link href="/settings" className="underline font-bold hover:text-amber-900 transition-colors">Settings</Link>.
            </div>
          </div>
        )}

        {/* Method selection */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-zinc-700 tracking-wide">Recipient Add Method</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Manual Entry */}
            <button
              type="button"
              onClick={() => setSelectedMethod('manual')}
              className={`group relative w-full h-32 sm:h-42 rounded-xl overflow-hidden border-2 text-left transition-all cursor-pointer flex flex-col justify-end
                  ${selectedMethod === 'manual'
                  ? 'border-brand-500 shadow-md shadow-brand-500/15'
                  : 'border-zinc-200 hover:border-zinc-300 hover:shadow-md'}`}
            >
              {/* Background Image */}
              <img
                src="/images/manual-list.png"
                alt="Manual Add"
                className="absolute inset-0 scale-120 h-full object-cover transition-transform duration-500 group-hover:scale-130"
              />

              {/* Selection Checkmark */}
              {selectedMethod === 'manual' && (
                <div className="absolute top-3 right-3 bg-brand-500 text-white rounded-full p-1 z-20 shadow-sm animate-in zoom-in duration-200">
                  <Check size={12} strokeWidth={3} />
                </div>
              )}

              {/* Bottom White Banner */}
              <div className="relative z-10 w-full bg-white border-t border-zinc-100 px-4 py-2.5 flex items-center gap-2">
                <Users size={14} className={selectedMethod === 'manual' ? 'text-brand-600' : 'text-zinc-500'} />
                <span className={`text-xs font-bold ${selectedMethod === 'manual' ? 'text-brand-700' : 'text-zinc-700'}`}>Manual Add</span>
              </div>
            </button>
            {/* Excel Upload (dummy) */}
            <button
              type="button"
              onClick={() => setSelectedMethod('excel')}
              className={`group relative w-full h-32 sm:h-42 rounded-xl overflow-hidden border-2 text-left transition-all cursor-pointer flex flex-col justify-end
                  ${selectedMethod === 'excel'
                  ? 'border-brand-500 shadow-md shadow-brand-500/15'
                  : 'border-zinc-200 hover:border-zinc-300 hover:shadow-md'}`}
            >
              {/* Background Image */}
              <img
                src="/images/excel2.png"
                alt="Excel Upload"
                className="absolute scale-120 inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-130"
              />

              {/* Selection Checkmark */}
              {selectedMethod === 'excel' && (
                <div className="absolute top-3 right-3 bg-brand-500 text-white rounded-full p-1 z-20 shadow-sm animate-in zoom-in duration-200">
                  <Check size={12} strokeWidth={3} />
                </div>
              )}

              {/* Bottom White Banner */}
              <div className="relative z-10 w-full bg-white border-t border-zinc-100 px-4 py-2.5 flex items-center gap-2">
                <Mail size={14} className={selectedMethod === 'excel' ? 'text-brand-600' : 'text-zinc-500'} />
                <span className={`text-xs font-bold ${selectedMethod === 'excel' ? 'text-brand-700' : 'text-zinc-700'}`}>Excel Upload</span>
              </div>
            </button>
          </div>
        </div>

        {/* Event Template Dropdown */}
        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-zinc-700 tracking-wide">Event Template</span>
          {loadingDocTemplates ? (
            <div className="h-12 bg-zinc-100 animate-pulse rounded-xl" />
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsOpenDropdown(prev => !prev)}
                className={`w-full bg-white border rounded-xl px-4 py-3 flex items-center justify-between text-sm transition-all cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20
                  ${isOpenDropdown ? 'border-brand-500 ring-2 ring-brand-500/20' : 'border-zinc-400 hover:border-zinc-600'}`}
              >
                {selectedTemplate ? (
                  <span className="font-semibold text-zinc-950">{selectedTemplate.name}</span>
                ) : (
                  <span className="text-zinc-600">Select an event template blueprint...</span>
                )}
                <ChevronDown size={16} className={`text-zinc-400 transition-transform ${isOpenDropdown ? 'rotate-180' : ''}`} />
              </button>

              {isOpenDropdown && (
                <div className="absolute z-30 left-0 right-0 mt-0 bg-white border border-zinc-200 rounded-2xl shadow-xl overflow-hidden max-h-56 overflow-y-auto py-1 animate-in fade-in slide-in-from-top-2 duration-200">
                  {docTemplates.length === 0 ? (
                    <div className="px-4 py-4 text-center text-xs text-zinc-400 font-medium">
                      No event templates available.{' '}
                      <Link
                      href="/event-templates/new"
                        className="text-brand-600 hover:text-brand-700 underline font-bold transition-colors cursor-pointer"
                      >
                        Create one first!
                      </Link>
                    </div>
                  ) : (
                    docTemplates.map((dt) => {
                      const isSelected = dt.id === selectedDocId
                      return (
                        <button
                          key={dt.id}
                          type="button"
                          onClick={() => {
                            setSelectedDocId(dt.id)
                            setIsOpenDropdown(false)
                          }}
                          className={`w-full px-4 py-2 flex items-center justify-between hover:bg-zinc-50 transition-colors text-left text-sm cursor-pointer
                            ${isSelected ? 'bg-brand-50/40 text-brand-700 font-semibold' : 'text-zinc-700'}`}
                        >
                          <span>{dt.name}</span>
                          {isSelected && <Check size={14} className="text-brand-600" />}
                        </button>
                      )
                    })
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal Footer */}
      <div className="flex items-center justify-end gap-3 px-4 sm:px-6 py-3 sm:py-4 border-t border-zinc-100 bg-zinc-50/50">
        <button onClick={onClose} className="btn-secondary px-5 py-2 text-sm font-semibold">Cancel</button>
        <button
          onClick={handleContinue}
          disabled={!selectedDocId}
          className="flex items-center gap-1.5 bg-brand-600 text-white rounded-full px-5 py-2 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continue
          <ChevronRight size={14} />
        </button>
      </div>
    </Modal>
  )
}
