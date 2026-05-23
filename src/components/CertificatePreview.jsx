'use client'

import { useEffect, useState, useRef } from 'react'
import { Loader2 } from 'lucide-react'
import api from '@/lib/axios'

export default function CertificatePreview({ assetPath, fields, recipient, originalWidth, originalHeight }) {
  const canvasRef = useRef(null)
  const fabricRef = useRef(null)
  const [loading, setLoading] = useState(true)
  const [dimensions, setDimensions] = useState({ width: 650, height: 400 })

  // 1. Initialize Fabric canvas & render PDF background
  useEffect(() => {
    let cancelled = false

    async function initCanvas() {
      setLoading(true)
      const [{ Canvas, Image: FabricImage, Textbox }] = await Promise.all([
        import('fabric'),
      ])
      const pdfjsLib = await import('pdfjs-dist')
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`

      // Get signed URL of design PDF asset
      const sigRes = await api.get(`/api/templates/asset-url?path=${encodeURIComponent(assetPath)}`)
      const { url } = sigRes.data

      const pdfDoc = await pdfjsLib.getDocument(url).promise
      const page = await pdfDoc.getPage(1)

      // Fit preview canvas within container width (max 650px)
      const targetWidth = Math.min(window.innerWidth - 80, 650)
      const baseViewport = page.getViewport({ scale: 1 })
      const currentScale = targetWidth / baseViewport.width
      const viewport = page.getViewport({ scale: currentScale })

      if (cancelled) {
        pdfDoc.destroy()
        return
      }

      const w = viewport.width
      const h = viewport.height
      setDimensions({ width: w, height: h })

      // Create high-res offscreen rendering of PDF
      const renderMultiplier = 2.5
      const highResViewport = page.getViewport({ scale: currentScale * renderMultiplier })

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

      // Create Fabric Canvas
      const fc = new Canvas(canvasRef.current, {
        width: w,
        height: h,
        selection: false,
        interactive: false
      })
      fabricRef.current = fc

      // Set background PDF image
      const bgImage = await FabricImage.fromURL(offscreen.toDataURL())
      bgImage.set({ selectable: false, evented: false, originX: 'left', originY: 'top', left: 0, top: 0 })
      bgImage.scaleToWidth(w)
      bgImage.scaleToHeight(h)
      fc.backgroundImage = bgImage

      // Calculate layout scale relative to original editor dimensions
      const scaleFactor = originalWidth ? w / originalWidth : 1

      // Add fields as read-only Textboxes
      fields.forEach((field) => {
        let displayText = field.key
        if (displayText === '[name]') displayText = recipient.name
        else if (displayText === '[email]') displayText = recipient.email
        else {
          displayText = recipient.customValues?.[field.key] || field.key
        }

        const text = new Textbox(displayText, {
          left: field.x * scaleFactor,
          top: field.y * scaleFactor,
          width: field.width * scaleFactor,
          fontSize: (field.fontSize ?? 24) * scaleFactor,
          fontFamily: field.fontFamily ?? 'OpenSans',
          fill: field.color ?? '#111827',
          fontWeight: field.fontWeight ?? 'normal',
          textAlign: field.align ?? 'left',
          selectable: false,
          evented: false,
          editable: false,
          data: { fieldKey: field.key }
        })
        fc.add(text)
      })

      fc.renderAll()
      if (!cancelled) setLoading(false)
    }

    initCanvas().catch((err) => {
      console.error('Fabric preview canvas failed to load:', err)
      setLoading(false)
    })

    return () => {
      cancelled = true
      if (fabricRef.current) {
        fabricRef.current.dispose()
        fabricRef.current = null
      }
    }
  }, [assetPath, fields, originalWidth])

  // 2. Update text values when recipient changes
  useEffect(() => {
    if (!fabricRef.current || loading) return

    const objects = fabricRef.current.getObjects()
    objects.forEach((obj) => {
      const fieldKey = obj.data?.fieldKey
      if (fieldKey) {
        let displayText = fieldKey
        if (displayText === '[name]') displayText = recipient.name
        else if (displayText === '[email]') displayText = recipient.email
        else {
          displayText = recipient.customValues?.[fieldKey] || fieldKey
        }
        obj.set('text', displayText)
      }
    })

    fabricRef.current.renderAll()
  }, [recipient, loading])

  return (
    <div
      className="relative shadow-xl rounded-xl overflow-hidden bg-white border border-zinc-200 mx-auto select-none"
      style={{
        width: dimensions.width,
        height: dimensions.height,
        minWidth: dimensions.width,
        minHeight: dimensions.height
      }}
    >
      {loading && (
        <div className="absolute inset-0 bg-zinc-50 flex flex-col items-center justify-center gap-3 z-10">
          <Loader2 className="animate-spin text-brand-600" size={28} />
          <p className="text-xs text-zinc-500 font-semibold">Rendering certificate preview...</p>
        </div>
      )}
      <canvas ref={canvasRef} />
    </div>
  )
}
