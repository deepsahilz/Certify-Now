'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Save, Loader2, ChevronLeft } from 'lucide-react'
import api from '@/lib/axios'
import FieldPanel from './FieldPanel'

const DEFAULT_PLACEHOLDERS = [
  { label: 'Recipient Name', key: '[name]' },
  { label: 'Email', key: '[email]' },
  { label: 'Certificate ID', key: '[id]' },
]

export default function TemplateEditor({ templateId, templateName, assetPath, existingFields = [], savedWidth, savedHeight }) {
  const router = useRouter()
  const canvasRef = useRef(null)
  const fabricRef = useRef(null)
  const [fields, setFields] = useState(existingFields)
  const [selectedField, setSelectedField] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [canvasReady, setCanvasReady] = useState(false)
  const [canvasDims, setCanvasDims] = useState({ width: 0, height: 0 })
  const [initError, setInitError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function initCanvas() {
      const [{ Canvas, Image: FabricImage }, pdfjsLib] = await Promise.all([
        import('fabric'),
        import('pdfjs-dist'),
      ])

      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`

      const sigRes = await api.get(`/api/templates/asset-url?path=${encodeURIComponent(assetPath)}`)
      const { url } = sigRes.data

      const pdfDoc = await pdfjsLib.getDocument(url).promise
      const page = await pdfDoc.getPage(1)

      const headerHeight = 100
      const padding = 100
      const sidePanelWidth = 350

      const availableWidth = window.innerWidth - 256 - sidePanelWidth - padding
      const availableHeight = window.innerHeight - headerHeight - padding

      const baseViewport = page.getViewport({ scale: 1 })
      const scaleX = availableWidth / baseViewport.width
      const scaleY = availableHeight / baseViewport.height
      const fittingScale = Math.min(scaleX, scaleY, 1.5)

      const viewport = page.getViewport({ scale: fittingScale })
      const renderMultiplier = 2.5
      const highResViewport = page.getViewport({ scale: fittingScale * renderMultiplier })

      const offscreen = document.createElement('canvas')
      offscreen.width = highResViewport.width
      offscreen.height = highResViewport.height

      const context = offscreen.getContext('2d')
      context.imageSmoothingEnabled = true
      context.imageSmoothingQuality = 'high'

      await page.render({
        canvasContext: context,
        viewport: highResViewport,
      }).promise

      if (cancelled) return

      const w = viewport.width
      const h = viewport.height
      setCanvasDims({ width: w, height: h })

      const fc = new Canvas(canvasRef.current, { width: w, height: h, selection: true })
      fabricRef.current = fc

      const bgImage = await FabricImage.fromURL(offscreen.toDataURL())
      bgImage.set({ selectable: false, evented: false, originX: 'left', originY: 'top', left: 0, top: 0 })
      bgImage.scaleToWidth(w)
      bgImage.scaleToHeight(h)
      fc.backgroundImage = bgImage
      fc.renderAll()

      if (existingFields.length > 0) {
        const { Textbox } = await import('fabric')
        const scaleFactor = savedWidth ? w / savedWidth : 1

        existingFields.forEach((field) => {
          const text = new Textbox(field.key, {
            left: field.x * scaleFactor,
            top: field.y * scaleFactor,
            fontSize: (field.fontSize ?? 24) * scaleFactor,
            fontFamily: field.fontFamily ?? 'OpenAISans',
            fill: field.color ?? '#111827',
            fontWeight: field.fontWeight ?? 'normal',
            textAlign: field.align ?? 'left',
            width: (field.width ?? 300) * scaleFactor,
            data: { fieldId: field.id },
            // Lock text content — only position/style is editable
            editable: false,
            lockUniScaling: true,
          })
          fc.add(text)
        })
        fc.renderAll()
      }

      fc.on('selection:created', (e) => {
        const obj = e.selected?.[0]
        if (obj?.data?.fieldId) setSelectedField(obj.data.fieldId)
      })
      fc.on('selection:cleared', () => setSelectedField(null))

      if (!cancelled) setCanvasReady(true)
    }

    initCanvas().catch((err) => {
      if (!cancelled) {
        console.error('Canvas init failed:', err)
        setInitError('Failed to load template. Please refresh and try again.')
      }
    })

    return () => {
      cancelled = true
      if (fabricRef.current) {
        fabricRef.current.dispose()
        fabricRef.current = null
      }
    }
  }, [assetPath, existingFields, savedWidth])

  const addField = useCallback(async (placeholder) => {
    if (!fabricRef.current) return
    const { Textbox } = await import('fabric')

    const fieldId = crypto.randomUUID()
    // Offset each new field slightly so stacked fields are visible
    const existingCount = fabricRef.current.getObjects().length
    const offset = existingCount * 20
    const newField = {
      id: fieldId, label: placeholder.label, key: placeholder.key,
      x: 60 + offset, y: 60 + offset, width: 320, fontSize: 24,
      fontFamily: 'OpenAISans', fontWeight: 'normal',
      color: '#111827', align: 'center',
    }

    const text = new Textbox(placeholder.key, {
      left: newField.x, top: newField.y,
      fontSize: newField.fontSize, fontFamily: newField.fontFamily,
      fill: newField.color, fontWeight: newField.fontWeight,
      textAlign: newField.align, width: newField.width,
      data: { fieldId },
      // Lock text content — only position/style is editable
      editable: false,
      lockUniScaling: true,
    })

    fabricRef.current.add(text)
    fabricRef.current.setActiveObject(text)
    fabricRef.current.renderAll()
    setFields((prev) => [...prev, newField])
    setSelectedField(fieldId)
  }, [])

  const updateField = useCallback((fieldId, updates) => {
    setFields((prev) => prev.map((f) => f.id === fieldId ? { ...f, ...updates } : f))
    if (!fabricRef.current) return
    const obj = fabricRef.current.getObjects().find((o) => o.data?.fieldId === fieldId)
    if (!obj) return
    // Text (key) is intentionally not updatable — it's a locked placeholder
    if (updates.fontSize !== undefined) obj.set('fontSize', updates.fontSize)
    if (updates.color !== undefined) obj.set('fill', updates.color)
    if (updates.fontWeight !== undefined) obj.set('fontWeight', updates.fontWeight)
    if (updates.align !== undefined) obj.set('textAlign', updates.align)
    fabricRef.current.renderAll()
  }, [])

  const removeField = useCallback((fieldId) => {
    if (!fabricRef.current) return
    const obj = fabricRef.current.getObjects().find((o) => o.data?.fieldId === fieldId)
    if (obj) { fabricRef.current.remove(obj); fabricRef.current.renderAll() }
    setFields((prev) => prev.filter((f) => f.id !== fieldId))
    if (selectedField === fieldId) setSelectedField(null)
  }, [selectedField])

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

      // ✅ Fixed: convert dataURL to blob directly — no network request needed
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

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-100">
      {/* Top bar */}
      <div className="absolute top-0 left-64 right-0 z-20 bg-white border-b border-zinc-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/design-templates')}
            className="text-zinc-600 hover:text-zinc-900 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <h1 className="text-base font-bold text-zinc-900">{templateName}</h1>
        </div>
        <div className="flex items-center gap-3">
          {saveError && <span className="text-xs text-red-600 font-medium">{saveError}</span>}
          <button
            onClick={save}
            disabled={saving || !canvasReady}
            className="flex items-center gap-2 bg-brand-600 text-white rounded-full px-5 py-2 text-sm font-medium hover:bg-brand-700 transition-all disabled:opacity-50"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {saving ? 'Saving…' : 'Save Template'}
          </button>
        </div>
      </div>

      {/* Canvas area */}
      <div className="flex-1 pt-20 overflow-auto flex items-start justify-center p-12 bg-zinc-100">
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

      {/* Right panel */}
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
  )
}