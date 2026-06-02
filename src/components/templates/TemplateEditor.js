'use client'

import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Save, Loader2, ChevronLeft, Undo2, Redo2, AlertTriangle, Layers, X } from 'lucide-react'
import api from '@/lib/axios'
import FieldPanel from './FieldPanel'
import PropertiesToolbar from './PropertiesToolbar'
import useTemplateCanvas from './hooks/useTemplateCanvas'

const DEFAULT_PLACEHOLDERS = [
  { label: 'Recipient Name', key: '[name]' },
  { label: 'Email', key: '[email]' },
  { label: 'Certificate ID', key: '[id]' },
]

export default function TemplateEditor({ templateId, templateName, assetPath, existingFields = [], savedWidth, savedHeight, hasIssuedDocs }) {
  const router = useRouter()
  const [fields, setFields] = useState(existingFields)
  const [selectedField, setSelectedField] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [isFieldPanelOpen, setIsFieldPanelOpen] = useState(false)

  // Undo / Redo History State
  const [past, setPast] = useState([])
  const [future, setFuture] = useState([])

  const saveStateToHistory = useCallback((fieldsOverride) => {
    if (!fabricRef.current) return
    setPast(prev => {
      const newState = fieldsOverride || fields
      // Prevent identical consecutive snapshots
      if (prev.length > 0 && JSON.stringify(prev[prev.length - 1]) === JSON.stringify(newState)) {
        return prev
      }

      const newPast = [...prev, newState]
      if (newPast.length > 50) newPast.shift()
      return newPast
    })
    setFuture([])
  }, [fields])

  const syncFieldsFromCanvas = useCallback(() => {
    if (!fabricRef.current) return
    setFields((prev) => prev.map((field) => {
      const obj = fabricRef.current.getObjects().find((o) => o.data?.fieldId === field.id)
      if (!obj) return field
      return {
        ...field,
        x: Math.round(obj.left),
        y: Math.round(obj.top),
        width: Math.round(obj.width * (obj.scaleX ?? 1)),
        fontSize: obj.fontSize ?? field.fontSize,
      }
    }))
  }, [])

  const { canvasRef, fabricRef, canvasReady, canvasDims, initError } = useTemplateCanvas({
    assetPath,
    existingFields,
    savedWidth,
    setSelectedField,
    onBeforeTransform: () => saveStateToHistory(),
    onObjectModified: () => syncFieldsFromCanvas()
  })

  const syncCanvasToFields = useCallback(async (targetFields) => {
    if (!fabricRef.current) return

    const existingObjects = fabricRef.current.getObjects()

    // 1. Remove objects that don't exist in targetFields (ignore background)
    existingObjects.forEach(obj => {
      if (obj.data?.fieldId && !targetFields.find(f => f.id === obj.data.fieldId)) {
        fabricRef.current.remove(obj)
      }
    })

    // 2. Update existing and Add missing
    const { Textbox } = await import('fabric')
    targetFields.forEach((field) => {
      const obj = existingObjects.find(o => o.data?.fieldId === field.id)
      if (obj) {
        obj.set({
          left: field.x, top: field.y, width: field.width, fontSize: field.fontSize,
          fontFamily: field.fontFamily || 'OpenSans', fill: field.color || '#111827',
          fontWeight: field.fontWeight || 'normal', fontStyle: field.fontStyle || 'normal', textAlign: field.align || 'center',
          scaleX: 1, scaleY: 1
        })
      } else {
        const text = new Textbox(field.key, {
          left: field.x, top: field.y, width: field.width, fontSize: field.fontSize,
          fontFamily: field.fontFamily || 'OpenSans', fill: field.color || '#111827',
          fontWeight: field.fontWeight || 'normal', fontStyle: field.fontStyle || 'normal', textAlign: field.align || 'center',
          data: { fieldId: field.id },
          editable: false, lockUniScaling: true, cornerSize: 7,
          cornerColor: '#7c3aed', borderColor: '#7c3aed', cornerStrokeColor: '#7c3aed',
          transparentCorners: false,
        })
        text.setControlsVisibility({ tl: false, tr: false, bl: false, br: false, mt: true, mb: true, ml: true, mr: true, mtr: false })
        fabricRef.current.add(text)
      }
    })
    fabricRef.current.renderAll()
  }, [])

  const undo = useCallback(async () => {
    if (past.length === 0 || !fabricRef.current) return
    const previousStateFields = past[past.length - 1]

    setFuture(prev => [fields, ...prev])
    setPast(prev => prev.slice(0, prev.length - 1))

    setFields(previousStateFields)
    await syncCanvasToFields(previousStateFields)

    const activeObj = fabricRef.current.getActiveObject()
    setSelectedField(activeObj?.data?.fieldId || null)
  }, [past, fields, syncCanvasToFields])

  const redo = useCallback(async () => {
    if (future.length === 0 || !fabricRef.current) return
    const nextStateFields = future[0]

    setPast(prev => [...prev, fields])
    setFuture(prev => prev.slice(1))

    setFields(nextStateFields)
    await syncCanvasToFields(nextStateFields)

    const activeObj = fabricRef.current.getActiveObject()
    setSelectedField(activeObj?.data?.fieldId || null)
  }, [future, fields, syncCanvasToFields])

  const addField = useCallback(async (placeholder) => {
    if (!fabricRef.current) return
    saveStateToHistory() // Capture state BEFORE adding

    const { Textbox } = await import('fabric')
    const fieldId = crypto.randomUUID()
    const existingCount = fabricRef.current.getObjects().length
    const offset = existingCount * 20
    const newField = {
      id: fieldId, label: placeholder.label, key: placeholder.key,
      x: 60 + offset, y: 60 + offset, width: 320, fontSize: 24,
      fontFamily: 'OpenSans', fontWeight: 'normal', fontStyle: 'normal',
      color: '#111827', align: 'center',
      ...(placeholder.key === '[id]' ? { idPrefix: '', idLength: 8, idType: 'alphanumeric' } : {})
    }

    const text = new Textbox(placeholder.key, {
      left: newField.x, top: newField.y,
      fontSize: newField.fontSize, fontFamily: newField.fontFamily,
      fill: newField.color, fontWeight: newField.fontWeight, fontStyle: newField.fontStyle,
      textAlign: newField.align, width: newField.width,
      data: { fieldId },
      editable: false,
      lockUniScaling: true,
      cornerSize: 7,
      cornerColor: '#7c3aed',
      borderColor: '#7c3aed',
      cornerStrokeColor: '#7c3aed',
      transparentCorners: false,
    })

    text.setControlsVisibility({
      tl: false, tr: false, bl: false, br: false,
      mt: true, mb: true, ml: true, mr: true, mtr: false
    })

    fabricRef.current.add(text)
    fabricRef.current.setActiveObject(text)
    fabricRef.current.renderAll()
    setFields((prev) => [...prev, newField])
    setSelectedField(fieldId)
  }, [saveStateToHistory])

  const updateField = useCallback((fieldId, updates, skipHistory = false) => {
    if (!skipHistory) saveStateToHistory() // Capture state BEFORE updating

    setFields((prev) => prev.map((f) => f.id === fieldId ? { ...f, ...updates } : f))
    if (!fabricRef.current) return
    const obj = fabricRef.current.getObjects().find((o) => o.data?.fieldId === fieldId)
    if (!obj) return
    if (updates.fontSize !== undefined) obj.set('fontSize', updates.fontSize)
    if (updates.fontFamily !== undefined) obj.set('fontFamily', updates.fontFamily)
    if (updates.color !== undefined) obj.set('fill', updates.color)
    if (updates.fontWeight !== undefined) obj.set('fontWeight', updates.fontWeight)
    if (updates.fontStyle !== undefined) obj.set('fontStyle', updates.fontStyle)
    if (updates.align !== undefined) obj.set('textAlign', updates.align)
    fabricRef.current.renderAll()
  }, [saveStateToHistory])

  const removeField = useCallback((fieldId) => {
    saveStateToHistory() // Capture state BEFORE removing

    if (!fabricRef.current) return
    const obj = fabricRef.current.getObjects().find((o) => o.data?.fieldId === fieldId)
    if (obj) { fabricRef.current.remove(obj); fabricRef.current.renderAll() }
    setFields((prev) => prev.filter((f) => f.id !== fieldId))
    if (selectedField === fieldId) setSelectedField(null)
  }, [selectedField, saveStateToHistory])

  const save = useCallback(async () => {
    if (!fabricRef.current || !canvasReady) return
    setSaving(true)
    setSaveError('')

    try {
      const updatedFields = fields.map((field) => {
        const obj = fabricRef.current.getObjects().find((o) => o.data?.fieldId === field.id)
        if (!obj) return field
        return {
          ...field,
          x: Math.round(obj.left),
          y: Math.round(obj.top),
          width: Math.round(obj.width * (obj.scaleX ?? 1)),
          fontSize: obj.fontSize ?? field.fontSize,
        }
      })

      // Convert dataURL to blob directly — no network request needed
      const previewDataUrl = fabricRef.current.toDataURL({ format: 'png', multiplier: 2 })
      const base64 = previewDataUrl.split(',')[1]
      const binary = atob(base64)
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
      const previewBlob = new Blob([bytes], { type: 'image/png' })

      const previewForm = new FormData()
      previewForm.append('file', previewBlob, `${templateId}.png`)
      previewForm.append('templateId', templateId)
      previewForm.append('type', 'preview')

      const previewRes = await api.post('/api/templates/upload', previewForm)
      const previewData = previewRes.data

      await api.patch(`/api/templates/${templateId}`, {
        fields: updatedFields,
        previewPath: previewData.path,
        width: canvasDims.width,
        height: canvasDims.height,
      })

      router.push('/design-templates')
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Save failed.'
      setSaveError(message)
      setSaving(false)
    }
  }, [fields, canvasReady, canvasDims, templateId, router])

  // Error state — canvas failed to initialize
  if (initError) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <p className="text-zinc-700 font-medium">{initError}</p>
        <button
          onClick={() => router.push('/design-templates')}
          className="text-sm text-brand-600 hover:underline font-medium"
        >
          Back to Templates
        </button>
      </div>
    )
  }

  // Keyboard shortcuts for Undo / Redo
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger if typing inside an input field
      if (e.target.tagName.toLowerCase() === 'input' || e.target.tagName.toLowerCase() === 'textarea') {
        return
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) {
          redo()
        } else {
          undo()
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        redo()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [undo, redo])

  const selectedFieldData = fields.find(f => f.id === selectedField)

  return (
    <div className="flex flex-col w-full h-screen overflow-hidden bg-zinc-100">
      {/* Top bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-zinc-200 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => router.push('/design-templates')}
            className="text-zinc-600 hover:text-zinc-900 transition-colors shrink-0"
          >
            <ChevronLeft size={20} />
          </button>
          <h1 className="text-base font-bold text-zinc-900 truncate max-w-[120px] sm:max-w-none">{templateName}</h1>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Undo/Redo Controls */}
          <div className="flex items-center border-r border-zinc-200 pr-2 sm:pr-3 mr-1 gap-1">
            <button
              onClick={undo}
              disabled={past.length === 0}
              className={`p-1.5 rounded-md transition-colors ${past.length === 0 ? 'text-zinc-300 cursor-not-allowed' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'}`}
              title="Undo"
            >
              <Undo2 size={18} />
            </button>
            <button
              onClick={redo}
              disabled={future.length === 0}
              className={`p-1.5 rounded-md transition-colors ${future.length === 0 ? 'text-zinc-300 cursor-not-allowed' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'}`}
              title="Redo"
            >
              <Redo2 size={18} />
            </button>
          </div>

          {/* Mobile toggle sidebar */}
          <button
            onClick={() => setIsFieldPanelOpen(!isFieldPanelOpen)}
            className="p-1.5 md:hidden text-zinc-600 hover:bg-zinc-100 rounded-md transition-all relative shrink-0"
            title="Toggle Field Panel"
          >
            <Layers size={18} />
            {fields.length > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-brand-600 border-2 border-white rounded-full" />
            )}
          </button>

          {saveError && <span className="text-xs text-red-600 font-medium hidden sm:inline">{saveError}</span>}
          <button
            onClick={save}
            disabled={saving || !canvasReady}
            className="flex items-center gap-1.5 sm:gap-2 bg-brand-600 cursor-pointer text-white rounded-full px-4 sm:px-5 py-2 text-sm font-medium hover:bg-brand-700 transition-all disabled:opacity-50 shrink-0"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            <span className="hidden sm:inline">{saving ? 'Saving…' : 'Save Template'}</span>
            <span className="sm:hidden">{saving ? 'Saving…' : 'Save'}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Center column: Toolbar + Canvas */}
        <div className="flex-1 flex flex-col bg-zinc-100 relative overflow-hidden">

          {/* Properties Toolbar */}
          <div className="h-11 bg-white border-b border-zinc-200 flex items-center px-4 sm:px-6 shadow-sm z-10 flex-shrink-0 w-full overflow-x-auto whitespace-nowrap scrollbar-none">
            <PropertiesToolbar selectedFieldData={selectedFieldData} updateField={updateField} onManualSnapshot={saveStateToHistory} />
          </div>

          {/* Canvas scroll area */}
          <div
            className="flex-1 overflow-auto flex items-start justify-center p-4 sm:p-12 relative"
            onClick={(e) => {
              if (e.target === e.currentTarget && fabricRef.current) {
                fabricRef.current.discardActiveObject()
                fabricRef.current.requestRenderAll()
                setSelectedField(null)
              }
            }}
          >
            <div
              className="shadow-2xl rounded-lg overflow-hidden bg-white relative transition-all duration-500"
              style={{ minWidth: canvasReady ? 'auto' : '800px', minHeight: canvasReady ? 'auto' : '560px' }}
            >
              {!canvasReady && (
                <div className="absolute inset-0 bg-zinc-50 flex flex-col items-center justify-center gap-3 z-10">
                  <Loader2 size={32} className="animate-spin text-brand-600" />
                  <p className="text-base text-zinc-700 font-bold">Initializing Canvas…</p>
                </div>
              )}
              <div className={`overflow-hidden transition-opacity duration-500 ${canvasReady ? 'opacity-100' : 'opacity-0'}`}>
                <canvas ref={canvasRef} />
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Backdrop Overlay */}
        {isFieldPanelOpen && (
          <div
            className="fixed inset-0 z-25 bg-zinc-950/40 backdrop-blur-xs md:hidden animate-in fade-in duration-200"
            onClick={() => setIsFieldPanelOpen(false)}
          />
        )}

        {/* Right panel */}
        <div className={`
          fixed inset-y-0 right-0 z-30 transform transition-transform duration-300 bg-white border-l border-zinc-200 w-72 flex flex-col h-full
          md:relative md:translate-x-0 md:z-0 md:h-auto
          ${isFieldPanelOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
        `}>
          {/* Mobile close button drawer header */}
          <div className="md:hidden flex items-center justify-between px-5 py-3.5 border-b border-zinc-150 bg-zinc-50 shrink-0">
            <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider">Field Panel Options</span>
            <button
              onClick={() => setIsFieldPanelOpen(false)}
              className="p-1 rounded-md hover:bg-zinc-200 text-zinc-500 hover:text-zinc-800 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <FieldPanel
            fields={fields}
            selectedFieldId={selectedField}
            defaultPlaceholders={DEFAULT_PLACEHOLDERS}
            onAdd={addField}
            onUpdate={updateField}
            onRemove={removeField}
            onSelect={setSelectedField}
          />
        </div>
      </div>
    </div>
  )
}