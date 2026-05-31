'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Trash2, Edit3, MoreVertical, PenTool } from 'lucide-react'
import api from '@/lib/axios'
import { formatRelativeTime } from '@/utils/helpers/date'
import ConfirmModal from '@/components/ConfirmModal'

export default function DocTemplateCard({ docTemplate, onDelete }) {
  const router = useRouter()
  const [deleting, setDeleting] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false)
      }
    }
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showMenu])

  async function handleDelete() {
    setDeleting(true)
    try {
      await api.delete(`/api/doc-templates/${docTemplate.id}`)
      onDelete(docTemplate.id)
      setShowDeleteModal(false)
    } catch {
      alert('Failed to delete event template.')
      setDeleting(false)
    }
  }

  const preview = docTemplate.designTemplate?.previewUrl
  const relativeTime = formatRelativeTime(docTemplate.updatedAt || docTemplate.createdAt)

  return (
    <div
      // className="group font-opensans relative bg-white rounded-lg shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.1)] hover:-translate-y-0.5 transition-all duration-200"
      className="group font-opensans relative bg-white rounded-lg shadow-md hover:shadow-xl  transition-all duration-200"

    >
      {/* Preview area — clickable to edit */}
      <button
        // onClick={() => router.push(`/event-templates/${docTemplate.id}/edit`)}
        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 rounded-t-2xl"
        aria-label={`Edit ${docTemplate.name}`}
      >
        {/* Preview */}
        <div
          className="relative bg-zinc-400 overflow-hidden rounded-t-lg h-30 md:h-40 border-b border-zinc-100 p-14 md:p-7 flex items-center justify-center"
          style={{
            backgroundImage: "url('/images/pattern (1).jpg')",
            backgroundSize: 'cover',
            backgroundPosition: 'bottom'
          }}
        >
          {preview ? (
            <div className="relative w-full h-full -mb-30 flex items-center justify-center">

              {/* Back card — lowest z, offset most */}
              <div
                className="absolute z-[1] rounded-lg transition-transform duration-300 translate-y-[-40px] opacity-80  scale-80 "
                style={{ boxShadow: '0 -2px 8px rgba(0,0,0,0.10)' }}
              >
                <img src={preview} alt="Design preview backdrop" className="block max-w-full rounded-lg border border-zinc-200" />
              </div>

              {/* Middle card */}
              <div
                className="absolute z-[2] rounded-lg transition-transform duration-300 translate-y-[-20px] scale-90  "
                style={{ boxShadow: '0 -2px 6px rgba(0,0,0,0.08)' }}
              >
                <img src={preview} alt="Design preview midground" className="block max-w-full rounded-lg border border-zinc-200" />
              </div>

              {/* Front card — highest z, no offset */}
              <div
                className="absolute z-[3] rounded-lg transition-transform duration-300 "
                style={{ boxShadow: '0 -4px 12px rgba(0,0,0,0.15)' }}
              >
                <img
                  src={preview}
                  alt={docTemplate.designTemplate?.name ?? 'Design preview'}
                  className="block  max-w-full rounded-lg"
                />
              </div>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-2">
              <PenTool size={28} strokeWidth={1.5} />
              <span className="text-xs text-zinc-400">No design linked</span>
            </div>
          )}
        </div>
      </button>

      {/* Footer */}
      <div className="px-4 pb-1 pt-2.5  md:py-2.5 flex w-full items-center justify-between gap-2  ">
        <div className='flex gap-2 items-center'>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 48 48"
            className="w-6 h-6 shrink-0"
          >
            <path fill="#c4b5fd" d="M40 45L8 45 8 3 30 3 40 13z" />
            <path fill="#f5f3ff" d="M38.5 14L29 14 29 4.5z" />
            <path fill="#7c3aed" d="M16 21H33V23H16zM16 25H29V27H16zM16 29H33V31H16zM16 33H29V35H16z" />
          </svg>
          <div className="flex flex-col">
            <div className="min-w-0 flex-1 flex items-center gap-1.5">
              <p className="text-[14px] capitalize font-bold text-zinc-900 truncate  leading-none">
                {docTemplate.name}
              </p>
            </div>
            {/* Bottom Metadata & Badges */}
            <div className="flex  items-center gap-2 md:mt-1">
              <span className="text-[11px] text-zinc-400 text-nowrap font-medium shrink-0">
                Edited {relativeTime}
              </span>
              <span className="text-zinc-300 select-none">•</span>
              <span className="text-[11px] text-zinc-500 font-semibold shrink-0">
                {docTemplate.issuedCount ?? 0} issued
              </span>
            </div>
          </div>
        </div>

        {/* Submenu action */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="w-7 h-5 flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
            aria-label="More options"
          >
            <MoreVertical size={16} />
          </button>

          {showMenu && (
            <div className="absolute left-0 mt-1 w-36 bg-white border border-zinc-200 rounded-xl shadow-lg py-1 z-20 animate-in fade-in slide-in-from-top-1 duration-100">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setShowMenu(false)
                  router.push(`/event-templates/${docTemplate.id}/edit`)
                }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Edit3 size={13} className="text-zinc-400" />
                Edit Event
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setShowMenu(false)
                  setShowDeleteModal(true)
                }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Trash2 size={13} className="text-red-400" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Event Template"
        message={`Are you sure you want to delete "${docTemplate.name}"? This action cannot be undone.`}
        loading={deleting}
      />
    </div>
  )
}
