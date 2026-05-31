'use client'

import { useState, useRef, useEffect } from 'react'
import { Mail, Sparkles } from 'lucide-react'
import api from '@/lib/axios'

export default function EmailTemplateEditor({
  initialData = null,
  onSave,
  onCancel,
  saving = false
}) {
  const [smtpSettings, setSmtpSettings] = useState(null)

  useEffect(() => {
    api.get('/api/settings/email')
      .then((res) => {
        if (res.data && res.data.fromEmail) {
          setSmtpSettings(res.data)
        }
      })
      .catch((err) => console.error(err))
  }, [])

  const [name, setName] = useState(initialData?.name || '')
  const [subject, setSubject] = useState(initialData?.subject || '')
  const [body, setBody] = useState(initialData?.body || '')

  // Track last focused input ('subject' or 'body') so we know where to insert placeholder
  const [lastFocusedField, setLastFocusedField] = useState('body')

  const subjectRef = useRef(null)
  const bodyRef = useRef(null)

  const [errors, setErrors] = useState({})

  const placeholders = [
    { label: 'Recipient Name', value: '[recipient_name]', desc: 'e.g. John Doe' },
    { label: 'Recipient Email', value: '[recipient_email]', desc: 'e.g. john@example.com' },
    { label: 'Event Name', value: '[event_name]', desc: 'e.g. React Summit 2026' }
  ]

  const handleFocus = (field) => {
    setLastFocusedField(field)
  }

  const insertPlaceholder = (placeholderValue) => {
    const activeRef = lastFocusedField === 'subject' ? subjectRef : bodyRef
    const value = lastFocusedField === 'subject' ? subject : body
    const setValue = lastFocusedField === 'subject' ? setSubject : setBody

    if (activeRef.current) {
      const input = activeRef.current
      const start = input.selectionStart
      const end = input.selectionEnd

      const newValue = value.substring(0, start) + placeholderValue + value.substring(end)
      setValue(newValue)
      if (errors[lastFocusedField]) {
        setErrors(prev => ({ ...prev, [lastFocusedField]: null }))
      }

      // Keep focus and place cursor right after inserted placeholder
      setTimeout(() => {
        input.focus()
        const newPos = start + placeholderValue.length
        input.setSelectionRange(newPos, newPos)
      }, 0)
    } else {
      // Fallback if no active focus
      setBody(prev => prev + placeholderValue)
      if (errors.body) setErrors(prev => ({ ...prev, body: null }))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const newErrors = {}

    if (!name.trim()) {
      newErrors.name = 'Template name is required'
    }
    if (!subject.trim()) {
      newErrors.subject = 'Email subject is required'
    }
    if (!body.trim()) {
      newErrors.body = 'Email body is required'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setErrors({})
    onSave({
      name: name.trim(),
      subject: subject.trim(),
      body: body.trim()
    })
  }

  // Live preview replacement logic (rendered as plain text in the simulated email client)
  const renderPreviewText = (text) => {
    if (!text) return ''
    return text
      .replaceAll('[recipient_name]', 'John Doe')
      .replaceAll('[recipient_email]', 'john.doe@example.com')
      .replaceAll('[event_name]', 'React Summit 2026')
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full">
      {/* Editor Form - 7 Cols */}
      <div className="lg:col-span-7 space-y-6">
        <form id="email-template-form" onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-6 shadow-sm space-y-4 sm:space-y-5">
            <h3 className="text-sm font-semibold text-zinc-900 flex items-center gap-2">
              <Mail size={16} className="text-brand-600" />
              {initialData ? 'Edit Email Template' : 'New Email Template'}
            </h3>

            {/* Template Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide">
                Template Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (errors.name) setErrors(prev => ({ ...prev, name: null }))
                }}
                placeholder="e.g. React Summit 2026 Attendee Email"
                className="input-default w-full"
                autoFocus
              />
              {errors.name && <p className="text-xs text-red-600 font-semibold">{errors.name}</p>}
              <p className="text-[11px] text-zinc-400">For internal organization only. Recipients won't see this.</p>
            </div>

            {/* Dynamic fields shortcuts */}
            <div className="space-y-2 pt-2 border-t border-zinc-100">
              <span className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide">
                Insert Dynamic Fields
              </span>
              <p className="text-[11px] text-zinc-500 mb-2">
                Click a tag to insert it at your cursor in the active input (Subject/Body).
              </p>
              <div className="flex flex-wrap gap-2">
                {placeholders.map((ph) => (
                  <button
                    key={ph.value}
                    type="button"
                    onClick={() => insertPlaceholder(ph.value)}
                    className="inline-flex items-center gap-1.5 bg-brand-50 hover:bg-brand-100 border border-brand-200 text-brand-700 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Sparkles size={11} className="text-brand-500" />
                    {ph.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Email Subject */}
            <div className="space-y-1.5 pt-2">
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide">
                Email Subject <span className="text-red-500">*</span>
              </label>
              <input
                ref={subjectRef}
                type="text"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value)
                  if (errors.subject) setErrors(prev => ({ ...prev, subject: null }))
                }}
                onFocus={() => handleFocus('subject')}
                placeholder="e.g. Your certificate for [event_name] is ready!"
                className="input-default w-full border border-zinc-200 focus:border-zinc-900 outline-none"
              />
              {errors.subject && <p className="text-xs text-red-600 font-semibold">{errors.subject}</p>}
            </div>

            {/* Email Body */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide">
                Email Body <span className="text-red-500">*</span>
              </label>
              <textarea
                ref={bodyRef}
                value={body}
                onChange={(e) => {
                  setBody(e.target.value)
                  if (errors.body) setErrors(prev => ({ ...prev, body: null }))
                }}
                onFocus={() => handleFocus('body')}
                placeholder="Write your email content here..."
                rows={10}
                className="w-full border border-zinc-200 rounded-lg p-3 text-sm text-zinc-900 outline-none focus:border-zinc-900 resize-none font-sans leading-relaxed h-72"
              />
              {errors.body && <p className="text-xs text-red-600 font-semibold">{errors.body}</p>}
            </div>
          </div>

          {/* Hidden submit button to preserve enter-key submission */}
          <button type="submit" className="hidden" />
        </form>
      </div>

      {/* Live Preview Pane - 5 Cols */}
      <div className="lg:col-span-5 space-y-4">
        <h3 className="text-xs font-semibold text-zinc-700 uppercase tracking-wide">
          Live Client Sample Preview
        </h3>

        <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm flex flex-col h-[520px]">
          {/* Email Client Header */}
          <div className="bg-zinc-50 border-b border-zinc-200 px-4 py-3 space-y-1.5 shrink-0">
            {/* Window controls decoration */}
            <div className="flex items-center gap-1.5 mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 inline-block"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 inline-block"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 inline-block"></span>
            </div>

            <div className="grid grid-cols-12 gap-1 text-xs">
              <span className="col-span-2 text-zinc-400 font-medium">From:</span>
              <span className="col-span-10 text-zinc-700 truncate font-medium">
                {smtpSettings?.fromEmail ? (
                  <>
                    {smtpSettings.fromName} <span className="text-zinc-400">&lt;{smtpSettings.fromEmail}&gt;</span>
                  </>
                ) : (
                  <>
                    CertifyNow Team <span className="text-zinc-400">&lt;no-reply@certifynow.com&gt;</span>
                  </>
                )}
              </span>
            </div>
            <div className="grid grid-cols-12 gap-1 text-xs">
              <span className="col-span-2 text-zinc-400 font-medium">To:</span>
              <span className="col-span-10 text-zinc-700 truncate">
                john.doe@example.com
              </span>
            </div>
            <div className="grid grid-cols-12 gap-1 text-xs border-t border-zinc-100 pt-1.5 mt-1.5">
              <span className="col-span-2 text-zinc-400 font-medium">Subject:</span>
              <span className="col-span-10 text-zinc-900 font-bold truncate">
                {renderPreviewText(subject) || <span className="text-zinc-300 font-normal italic">No subject specified</span>}
              </span>
            </div>
          </div>

          {/* Email Content Area */}
          <div className="flex-1 p-5 overflow-y-auto bg-white font-sans text-sm text-zinc-800 leading-relaxed space-y-4">
            {/* Email Body text with placeholders resolved */}
            <div className="whitespace-pre-line">
              {renderPreviewText(body) || (
                <span className="text-zinc-300 italic">Email body preview will appear here.</span>
              )}
            </div>

            {/* Simulated Attachment Box */}
            <div className="border border-zinc-200 rounded-xl p-3 flex items-center justify-between mt-8 bg-zinc-50/50">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 bg-brand-50 border border-brand-100 rounded-lg flex items-center justify-center text-brand-600 shrink-0">
                  <Mail size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-zinc-900 truncate">certificate.pdf</p>
                  <p className="text-[10px] text-zinc-400">1.2 MB · PDF Document</p>
                </div>
              </div>
              <span className="text-[10px] bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-full font-medium shrink-0">
                Attachment
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
