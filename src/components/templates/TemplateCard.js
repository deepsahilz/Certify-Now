'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Trash2, MoreHorizontal } from 'lucide-react'
import Image from 'next/image'
import axios from '@/lib/axios'

export default function TemplateCard({ template, onDelete }) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!confirm(`Delete "${template.name}"? This cannot be undone.`)) return
    setDeleting(true)
    try {
      await axios.delete(`/api/templates/${template.id}`)
      onDelete(template.id)
    } catch (err) {
      alert('Failed to delete template.')
      setDeleting(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm  group hover:shadow-md transition-shadow">
      {/* Preview image */}
      <div
        className="relative bg-zinc-50 cursor-pointer overflow-hidden h-46 flex items-center justify-center"
        onClick={() => router.push(`/design-templates/${template.id}/edit`)}
      >
        {template.previewUrl ? (
          <Image
            src={template.previewUrl}
            alt={template.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-zinc-400 text-xs">
            No preview
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-zinc-900/0 group-hover:bg-zinc-900/10 transition-colors flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-white text-zinc-900 text-xs font-bold px-4 py-2 rounded-full shadow">
            Edit Template
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 flex items-center justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-zinc-900 truncate">{template.name}</p>
          <p className="text-xs text-zinc-500 mt-0.5">
            {new Date(template.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        </div>

        {/* Actions */}
        <div className="relative flex-shrink-0 ml-3">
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
                onClick={(e) => { e.stopPropagation(); setMenuOpen(false); router.push(`/design-templates/${template.id}/edit`) }}
                className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50 transition-colors"
              >
                <Pencil size={13} /> Edit
              </button>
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
    </div>
  )
}
