import { useEffect, useRef, useState } from 'react'
import api from '@/lib/axios'

export default function useTemplateCanvas({ assetPath, existingFields, savedWidth, setSelectedField, onBeforeTransform, onObjectModified }) {
  const canvasRef = useRef(null)
  const fabricRef = useRef(null)
  const [canvasReady, setCanvasReady] = useState(false)
  const [canvasDims, setCanvasDims] = useState({ width: 0, height: 0 })
  const [initError, setInitError] = useState('')

  // Store callbacks in a ref to prevent stale closures inside the useEffect
  const callbacksRef = useRef({ onBeforeTransform, onObjectModified })
  useEffect(() => {
    callbacksRef.current = { onBeforeTransform, onObjectModified }
  }, [onBeforeTransform, onObjectModified])

  useEffect(() => {
    let cancelled = false

    async function initCanvas() {
      // Force load custom fonts to prevent them from falling back to default page fonts on the canvas
      try {
        await Promise.all([
          document.fonts.load('24px OpenSans'),
          document.fonts.load('bold 24px OpenSans'),
          document.fonts.load('italic 24px OpenSans'),
          document.fonts.load('bold italic 24px OpenSans'),

          document.fonts.load('24px Poppins'),
          document.fonts.load('bold 24px Poppins'),
          document.fonts.load('italic 24px Poppins'),
          document.fonts.load('bold italic 24px Poppins'),

          document.fonts.load('24px Roboto'),
          document.fonts.load('bold 24px Roboto'),
          document.fonts.load('italic 24px Roboto'),
          document.fonts.load('bold italic 24px Roboto'),

          document.fonts.load('24px Sohne'),
          document.fonts.load('bold 24px Sohne')
        ])
      } catch (e) {
        console.warn('Failed to preload fonts', e)
      }

      const [{ Canvas, Image: FabricImage, Object: FabricObject }, pdfjsLib] = await Promise.all([
        import('fabric'),
        import('pdfjs-dist'),
      ])

      // Override the default rotation cursor (crosshair +) with a modern rotate icon
      if (FabricObject.prototype.controls && FabricObject.prototype.controls.mtr) {
        const rotateSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#111827" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>'
        FabricObject.prototype.controls.mtr.cursorStyle = `url("data:image/svg+xml,${encodeURIComponent(rotateSvg)}") 12 12, auto`
      }

      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`

      const sigRes = await api.get(`/api/templates/asset-url?path=${encodeURIComponent(assetPath)}`)
      const { url } = sigRes.data

      const pdfDoc = await pdfjsLib.getDocument(url).promise
      const page = await pdfDoc.getPage(1)

      const headerHeight = 100
      const padding = 24 // reduced padding on mobile for tighter fit
      const isMobile = window.innerWidth < 768
      const sidebarWidth = isMobile ? 0 : 256
      const sidePanelWidth = isMobile ? 0 : 288

      const availableWidth = Math.max(280, window.innerWidth - sidebarWidth - sidePanelWidth - padding)
      const availableHeight = Math.max(300, window.innerHeight - headerHeight - padding)

      const baseViewport = page.getViewport({ scale: 1 })
      const scaleX = availableWidth / baseViewport.width
      const scaleY = availableHeight / baseViewport.height
      const fittingScale = Math.max(0.1, Math.min(scaleX, scaleY, 1.5))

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
            fontFamily: field.fontFamily ?? 'OpenSans',
            fill: field.color ?? '#111827',
            fontWeight: field.fontWeight ?? 'normal',
            fontStyle: field.fontStyle ?? 'normal',
            textAlign: field.align ?? 'left',
            width: (field.width ?? 300) * scaleFactor,
            data: { fieldId: field.id },
            // Lock text content — only position/style is editable
            editable: false,
            lockUniScaling: true,

            cornerSize: 7,
            cornerColor: '#7c3aed',
            borderColor: '#7c3aed',
            cornerStrokeColor: '#7c3aed',
            transparentCorners: false,
          })
          text.setControlsVisibility({
            tl: false,
            tr: false,
            bl: false,
            br: false,
            mt: true,
            mb: true,
            ml: true,
            mr: true,
            mtr: false
          })
          fc.add(text)
        })
        fc.renderAll()
      }

      fc.on('selection:created', (e) => {
        const obj = e.selected?.[0]
        if (obj?.data?.fieldId) setSelectedField(obj.data.fieldId)
      })
      fc.on('selection:updated', (e) => {
        const obj = e.selected?.[0]
        if (obj?.data?.fieldId) setSelectedField(obj.data.fieldId)
      })
      fc.on('selection:cleared', () => setSelectedField(null))

      // Hover border effect
      let hoveredObj = null
      fc.on('mouse:over', (e) => {
        if (e.target && e.target.data?.fieldId && e.target !== fc.getActiveObject()) {
          hoveredObj = e.target
          fc.requestRenderAll()
        }
      })
      fc.on('mouse:out', (e) => {
        if (e.target === hoveredObj) {
          hoveredObj = null
          fc.requestRenderAll()
        }
      })
      fc.on('after:render', () => {
        if (hoveredObj && hoveredObj !== fc.getActiveObject()) {
          const ctx = fc.getContext()
          ctx.save()
          const bound = hoveredObj.getBoundingRect()
          ctx.strokeStyle = '#7c3aed'
          ctx.lineWidth = 1
          ctx.strokeRect(bound.left, bound.top, bound.width, bound.height)
          ctx.restore()
        }
      })

      fc.on('before:transform', () => {
        if (callbacksRef.current.onBeforeTransform) callbacksRef.current.onBeforeTransform()
      })
      
      fc.on('object:modified', () => {
        if (callbacksRef.current.onObjectModified) callbacksRef.current.onObjectModified()
      })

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
  }, [assetPath, existingFields, savedWidth, setSelectedField])

  return { canvasRef, fabricRef, canvasReady, canvasDims, initError }
}
