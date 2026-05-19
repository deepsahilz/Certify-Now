'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Trash2, MoreHorizontal, PenTool, Mail } from 'lucide-react'
import api from '@/lib/axios'

export default function DocTemplateCard({ docTemplate, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false)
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

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm group hover:shadow-md transition-shadow">
      {/* Preview */}
      <div className="relative bg-zinc-50 h-44 flex items-center justify-center overflow-hidden">
        {preview ? (
          <Image
            src={preview}
            alt={docTemplate.designTemplate?.name ?? 'Design preview'}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 text-zinc-400">
            <PenTool size={28} strokeWidth={1.5} />
            <span className="text-xs font-medium">No design linked</span>
          </div>
        )}

        {/* Overlay badge */}
        {docTemplate.designTemplate && (
          <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm text-zinc-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-zinc-200 shadow-sm truncate max-w-[80%]">
            {docTemplate.designTemplate.name}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-zinc-900 truncate">{docTemplate.name}</p>
            {docTemplate.description && (
              <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">{docTemplate.description}</p>
            )}
          </div>

          {/* Actions */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              onBlur={() => setTimeout(() => setMenuOpen(false), 150)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
            >
              <MoreHorizontal size={16} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 bottom-full mb-1 bg-white border border-zinc-200 rounded-xl shadow-lg z-10 w-36 py-1 overflow-hidden">
                <button
                  onClick={(e) => { e.stopPropagation(); setMenuOpen(false); handleDelete() }}
                  disabled={deleting}
                  className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  <Trash2 size={13} /> {deleting ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Email template badge */}
        <div className="mt-3 flex items-center gap-1.5">
          <Mail size={11} className="text-zinc-400 flex-shrink-0" />
          <span className="text-[10px] text-zinc-500 font-medium">Default System Email</span>
        </div>

        <p className="text-[10px] text-zinc-400 mt-2">
          {new Date(docTemplate.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </p>
      </div>
    </div>
  )
}
