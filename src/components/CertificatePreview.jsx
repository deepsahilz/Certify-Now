'use client'

import { useEffect, useState, useRef } from 'react'
import { Loader2 } from 'lucide-react'
import api from '@/lib/axios'

export default function CertificatePreview({ assetPath, fields, recipient, originalWidth, originalHeight }) {
  const canvasRef = useRef(null)
  const fabricRef = useRef(null)
  const containerRef = useRef(null)
  const pdfDocRef = useRef(null)
  const [loading, setLoading] = useState(true)
  const [dimensions, setDimensions] = useState({ width: null, height: null })
  const [parentWidth, setParentWidth] = useState(null)

  // Measure parent width and handle resize with 250ms debounce
  useEffect(() => {
    if (!containerRef.current) return

    let timeoutId = null
    const handleResize = () => {
      if (timeoutId) clearTimeout(timeoutId)
      timeoutId = setTimeout(() => {
        const w = containerRef.current?.parentElement?.clientWidth
        if (w && w !== parentWidth) {
          setParentWidth(w)
        }
      }, 250)
    }

    // Set initial width
    const initialWidth = containerRef.current?.parentElement?.clientWidth
    if (initialWidth) {
      setParentWidth(initialWidth)
    }

    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      if (timeoutId) clearTimeout(timeoutId)
    }
  }, [parentWidth])

  // Clean up PDF Document on unmount
  useEffect(() => {
    return () => {
      if (pdfDocRef.current) {
        pdfDocRef.current.destroy()
        pdfDocRef.current = null
      }
    }
  }, [])

  // 1. Initialize Fabric canvas & render PDF background
  useEffect(() => {
    if (parentWidth === null) return
    let cancelled = false

    async function initCanvas() {
      setLoading(true)
      const [{ Canvas, Image: FabricImage, Textbox }] = await Promise.all([
        import('fabric'),
      ])
      const pdfjsLib = await import('pdfjs-dist')
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`

      // Pre-load all font families and style variants used in fields to prevent rendering default fallback fonts
      const fontLoads = []
      fields.forEach(field => {
        const font = field.fontFamily || 'OpenSans'
        const isBold = field.fontWeight === 'bold'
        const isItalic = field.fontStyle === 'italic'
        const stylePrefix = (isBold && isItalic) ? 'bold italic ' : isBold ? 'bold ' : isItalic ? 'italic ' : ''
        
        fontLoads.push(
          document.fonts.load(`${stylePrefix}16px "${font}"`)
            .catch(e => console.warn(`Failed to preload font ${stylePrefix}${font}:`, e))
        )
      })
      await Promise.all(fontLoads)

      let pdfDoc = pdfDocRef.current
      if (!pdfDoc) {
        // Get signed URL of design PDF asset
        const sigRes = await api.get(`/api/templates/asset-url?path=${encodeURIComponent(assetPath)}`)
        const { url } = sigRes.data
        pdfDoc = await pdfjsLib.getDocument(url).promise
        pdfDocRef.current = pdfDoc
      }

      const page = await pdfDoc.getPage(1)

      // Fit preview canvas within container width (max 800px)
      const targetWidth = Math.min(parentWidth, 800)
      const baseViewport = page.getViewport({ scale: 1 })
      const currentScale = targetWidth / baseViewport.width
      const viewport = page.getViewport({ scale: currentScale })

      if (cancelled) {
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
        const displayText = (field.key === '[name]')
          ? (recipient.name || '')
          : (field.key === '[email]')
            ? (recipient.email || '')
            : (recipient.customValues?.[field.key] || '')

        const text = new Textbox(displayText, {
          left: field.x * scaleFactor,
          top: field.y * scaleFactor,
          width: field.width * scaleFactor,
          fontSize: (field.fontSize ?? 24) * scaleFactor,
          fontFamily: field.fontFamily ?? 'OpenSans',
          fill: field.color ?? '#111827',
          fontWeight: field.fontWeight ?? 'normal',
          fontStyle: field.fontStyle ?? 'normal',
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
  }, [assetPath, fields, originalWidth, parentWidth])

  // 2. Update text values when recipient changes
  useEffect(() => {
    if (!fabricRef.current || loading) return

    const objects = fabricRef.current.getObjects()
    objects.forEach((obj) => {
      const fieldKey = obj.data?.fieldKey
      if (fieldKey) {
        const displayText = (fieldKey === '[name]')
          ? (recipient.name || '')
          : (fieldKey === '[email]')
            ? (recipient.email || '')
            : (recipient.customValues?.[fieldKey] || '')
        obj.set('text', displayText)
      }
    })

    fabricRef.current.renderAll()
  }, [recipient, loading])

  return (
    <div
      ref={containerRef}
      className="relative shadow-xl rounded-xl overflow-hidden bg-white border border-zinc-200 mx-auto select-none"
      style={{
        width: dimensions.width ? `${dimensions.width}px` : '100%',
        height: dimensions.height ? `${dimensions.height}px` : '400px',
        maxWidth: '100%'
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
