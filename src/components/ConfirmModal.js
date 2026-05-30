'use client'

import { AlertTriangle, Loader2 } from 'lucide-react'
import Modal from './Modal'

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Delete',
  cancelText = 'Cancel',
  loading = false,
  isDestructive = true,
  variant
}) {
  const resolvedVariant = variant || (isDestructive ? 'danger' : 'brand')

  const styles = {
    danger: {
      iconBg: 'bg-red-50 text-red-600',
      btn: 'bg-red-600 hover:bg-red-700 shadow-red-500/10'
    },
    warning: {
      iconBg: 'bg-amber-50 text-amber-600',
      btn: 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/10'
    },
    brand: {
      iconBg: 'bg-brand-50 text-brand-600',
      btn: 'bg-brand-600 hover:bg-brand-700 shadow-brand-500/10'
    }
  }[resolvedVariant]

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-6">
        <div className="flex items-start gap-4">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${styles.iconBg}`}>
            <AlertTriangle size={20} />
          </div>
          <div className="space-y-1">
            <p className="text-sm text-zinc-600 leading-relaxed font-medium">
              {message}
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-3 border-t border-zinc-100">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-5 py-2.5 rounded-full text-sm font-semibold text-zinc-600 hover:bg-zinc-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white transition-all cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${styles.btn}`}
          >
            {loading && <Loader2 size={14} className="animate-spin" />}
            {loading ? 'Processing…' : confirmText}
          </button>
        </div>
      </div>
    </Modal>
  )
}
