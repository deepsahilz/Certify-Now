'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, Edit3, MoreVertical, ImageOff, Image as ImageIcon } from 'lucide-react'
import Image from 'next/image'
import api from '@/lib/axios'
import { formatRelativeTime } from '@/utils/helpers/date'
import ConfirmModal from '@/components/ConfirmModal'

export default function TemplateCard({ template, onDelete, onEdit }) {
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
      await api.delete(`/api/templates/${template.id}`)
      onDelete(template.id)
      setShowDeleteModal(false)
    } catch (err) {
      alert('Failed to delete template.')
      setDeleting(false)
    }
  }

  const relativeTime = formatRelativeTime(template.updatedAt || template.createdAt)

  return (
    <div
      className="group relative bg-white rounded-lg overflow-visible shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.1)] hover:-translate-y-0.5 transition-all duration-200"
      style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      {/* Preview area — entire area is clickable, no redundant hover label */}
      <button
        onClick={() => onEdit(template)}
        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 rounded-t-2xl cursor-pointer"
        aria-label={`Open ${template.name}`}
      >
        {/* bg-zinc-100 gives the grey mat; p-3 insets the image */}
        <div
          className="relative bg-zinc-200 rounded-t-lg overflow-hidden aspect-video border-b border-zinc-100 p-3"
          style={{
            // backgroundImage: "url('/images/pattern3.jpg')",
            backgroundSize: '',
            backgroundPosition: 'center'
          }}
        >
          {template.previewUrl ? (
            <div className="relative w-full h-full rounded-lg overflow-hidden">
              <Image
                src={template.previewUrl}
                alt={template.name}
                fill
                className="object-contain"
              // sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-zinc-300">
              <ImageOff size={28} strokeWidth={1.5} />
              <span className="text-xs text-zinc-400">No preview</span>
            </div>
          )}
        </div>
      </button>

      {/* Footer */}
      <div className="px-4 py-2 md:py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1 flex items-center gap-2">
          <ImageIcon size={20} className="text-zinc-500 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] capitalize font-semibold text-zinc-900 truncate leading-snug">
              {template.name}
            </p>
            <p className="text-[11.5px] text-nowrap text-zinc-400  font-medium">
              Edited {relativeTime}
            </p>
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
            <div className="absolute right-0 mt-1 w-36 bg-white border border-zinc-200 rounded-xl shadow-lg py-1 z-20 animate-in fade-in slide-in-from-top-1 duration-100">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setShowMenu(false)
                  onEdit(template)
                }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Edit3 size={13} className="text-zinc-400" />
                Edit Design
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
        title="Delete Design Template"
        message={`Are you sure you want to delete "${template.name}"? This action cannot be undone.`}
        loading={deleting}
      />
    </div>
  )
}