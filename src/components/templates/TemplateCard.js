'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, ImageOff } from 'lucide-react'
import Image from 'next/image'
import api from '@/lib/axios'
import { formatRelativeTime } from '@/utils/helpers/date'

export default function TemplateCard({ template, onDelete }) {
  const router = useRouter()
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!confirm(`Delete "${template.name}"? This cannot be undone.`)) return
    setDeleting(true)
    try {
      await api.delete(`/api/templates/${template.id}`)
      onDelete(template.id)
    } catch (err) {
      alert('Failed to delete template.')
      setDeleting(false)
    }
  }

  const relativeTime = formatRelativeTime(template.updatedAt || template.createdAt)

  return (
    <div
      className="group relative bg-white rounded-2xl  overflow-visible shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.1)] hover:-translate-y-0.5 transition-all duration-200"
      style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      {/* Preview area — entire area is clickable, no redundant hover label */}
      <button
        onClick={() => router.push(`/design-templates/${template.id}/edit`)}
        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 rounded-t-2xl"
        aria-label={`Open ${template.name}`}
      >
        {/* bg-zinc-100 gives the grey mat; p-3 insets the image */}
        <div className="relative bg-zinc-200 rounded-t-2xl overflow-hidden aspect-video border-b border-zinc-100 p-3">
          {template.previewUrl ? (
            <div className="relative w-full h-full  rounded-lg overflow-hidden ">
              <Image
                src={template.previewUrl}
                alt={template.name}
                fill
                className="object-contain"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-zinc-300">
              <ImageOff size={28} strokeWidth={1.5} />
              <span className="text-xs text-zinc-400">No preview</span>
            </div>
          )}

          {/* Subtle hover tint — no label */}
          {/* <div className="absolute inset-0 bg-black/0 group-hover:bg-black/8 transition-colors duration-200 rounded-t-2xl" /> */}
        </div>
      </button>

      {/* Footer */}
      <div className="px-4 py-3.5 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-semibold text-zinc-900 truncate leading-snug">
            {template.name}
          </p>
          <p className="text-[11.5px] text-zinc-400 mt-0.5 font-medium">
            Edited {relativeTime}
          </p>
        </div>

        {/* Actions — delete directly */}
        <div className="relative flex-shrink-0">
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
            aria-label="Delete template"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}