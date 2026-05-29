'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Trash2, PenTool, Mail } from 'lucide-react'
import api from '@/lib/axios'
import { formatRelativeTime } from '@/utils/helpers/date'

export default function DocTemplateCard({ docTemplate, onDelete }) {
  const router = useRouter()
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!confirm(`Delete "${docTemplate.name}"? This cannot be undone.`)) return
    setDeleting(true)
    try {
      await api.delete(`/api/doc-templates/${docTemplate.id}`)
      onDelete(docTemplate.id)
    } catch {
      alert('Failed to delete doc template.')
      setDeleting(false)
    }
  }

  const preview = docTemplate.designTemplate?.previewUrl
  const relativeTime = formatRelativeTime(docTemplate.updatedAt || docTemplate.createdAt)

  return (
    <div
      className="group relative bg-white rounded-2xl overflow-visible shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.1)] hover:-translate-y-0.5 transition-all duration-200"
      style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      {/* Preview area — clickable to edit */}
      <button
        onClick={() => router.push(`/doc-templates/${docTemplate.id}/edit`)}
        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 rounded-t-2xl"
        aria-label={`Edit ${docTemplate.name}`}
      >
        {/* Preview */}
        <div className="relative bg-zinc-200 rounded-t-2xl overflow-hidden aspect-video border-b border-zinc-100 p-3">
          {preview ? (
            <div className="relative w-full h-full rounded-lg overflow-hidden">
              <Image
                src={preview}
                alt={docTemplate.designTemplate?.name ?? 'Design preview'}
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-zinc-300">
              <PenTool size={28} strokeWidth={1.5} />
              <span className="text-xs text-zinc-400">No design linked</span>
            </div>
          )}

          {/* Overlay badge */}
          {/* {docTemplate.designTemplate && (
            <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm text-zinc-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-zinc-200 shadow-sm truncate max-w-[80%]">
              {docTemplate.designTemplate.name}
            </div>
          )} */}
        </div>
      </button>

      {/* Footer */}
      <div className="px-4 py-3.5 flex flex-col gap-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[14px] uppercase font-semibold text-zinc-900 truncate leading-snug">
              {docTemplate.name}
            </p>
            {docTemplate.description && (
              <p className="text-[11.5px] text-zinc-500 mt-0.5 line-clamp-1 ">{docTemplate.description}</p>
            )}
          </div>

          {/* Actions — delete directly */}
          <div className="relative flex-shrink-0">
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
              aria-label="Delete document template"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        {/* Bottom Metadata & Badges */}
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1 max-w-[150px]">
              <Mail size={11} className="text-zinc-400 flex-shrink-0" />
              <span 
                className="text-[10px] text-zinc-500 font-medium truncate" 
                title={docTemplate.emailTemplate?.name || 'Default System Email'}
              >
                {docTemplate.emailTemplate?.name || 'Default Email'}
              </span>
            </div>
            {(docTemplate.issuedCount > 0) && (
              <span className="text-[9px] bg-brand-50 text-brand-700 border border-brand-100 px-1.5 py-0.5 rounded font-bold tracking-wide uppercase">
                {docTemplate.issuedCount} Issued
              </span>
            )}
          </div>
          <span className="text-[11px] text-zinc-400 font-medium shrink-0">
            Edited {relativeTime}
          </span>
        </div>
      </div>
    </div>
  )
}
