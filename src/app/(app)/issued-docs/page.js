'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { FileCheck, Plus, Search, Calendar, User, Mail, Sparkles, X, ChevronRight, Download, Loader2 } from 'lucide-react'
import api from '@/lib/axios'

export default function IssuedDocsPage() {
  const router = useRouter()
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedMethod, setSelectedMethod] = useState('manual') // 'manual' | 'excel'
  const [docTemplates, setDocTemplates] = useState([])
  const [selectedDocId, setSelectedDocId] = useState('')
  const [loadingDocTemplates, setLoadingDocTemplates] = useState(false)
  const [downloadingId, setDownloadingId] = useState(null)

  // Fetch issued docs on mount
  useEffect(() => {
    api.get('/api/issued-docs')
      .then((res) => {
        setDocs(Array.isArray(res.data) ? res.data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // Fetch doc templates when modal opens
  useEffect(() => {
    if (isModalOpen && docTemplates.length === 0) {
      setLoadingDocTemplates(true)
      api.get('/api/doc-templates')
        .then((res) => {
          setDocTemplates(Array.isArray(res.data) ? res.data : [])
          setLoadingDocTemplates(false)
        })
        .catch(() => setLoadingDocTemplates(false))
    }
  }, [isModalOpen, docTemplates])

  const filteredDocs = docs.filter((doc) => {
    const term = search.toLowerCase()
    return (
      doc.recipientName?.toLowerCase().includes(term) ||
      doc.recipientEmail?.toLowerCase().includes(term) ||
      doc.docTemplate?.name?.toLowerCase().includes(term)
    )
  })

  function handleContinue() {
    if (!selectedDocId) return
    setIsModalOpen(false)
    router.push(`/issued-docs/new?method=${selectedMethod}&docTemplateId=${selectedDocId}`)
  }

  async function handleDownload(doc) {
    if (!doc.docTemplate?.designTemplate?.assetPath) {
      alert('Template asset path not found.')
      return
    }

    try {
      setDownloadingId(doc.id)

      // 1. Get signed URL for the background PDF
      const sigRes = await api.get(`/api/templates/asset-url?path=${encodeURIComponent(doc.docTemplate.designTemplate.assetPath)}`)
      const { url } = sigRes.data

      // 2. Fetch the PDF file as arrayBuffer
      const response = await fetch(url)
      const pdfBytes = await response.arrayBuffer()

      // 3. Load pdf-lib and initialize PDFDoc
      const { PDFDocument, rgb } = await import('pdf-lib')
      const pdfDoc = await PDFDocument.load(pdfBytes)
      const page = pdfDoc.getPage(0)
      
      const { width: nativeWidth, height: nativeHeight } = page.getSize()
      const rotation = page.getRotation().angle

      // Account for rotation swaps in dimensions
      const isRotated = rotation === 90 || rotation === 270
      const pageWidth = isRotated ? nativeHeight : nativeWidth
      const pageHeight = isRotated ? nativeWidth : nativeHeight

      // Account for cropBox if present
      const cropBox = page.getCropBox()
      const cropX = cropBox.x || 0
      const cropY = cropBox.y || 0
      let cropWidth = cropBox.width || pageWidth
      let cropHeight = cropBox.height || pageHeight

      // Swap crop width and height if rotated (since getCropBox returns physical unrotated dimensions)
      if (isRotated) {
        const temp = cropWidth
        cropWidth = cropHeight
        cropHeight = temp
      }

      const designWidth = doc.docTemplate.designTemplate.width || 800
      const designHeight = doc.docTemplate.designTemplate.height || 560

      const scaleX = cropWidth / designWidth
      const scaleY = cropHeight / designHeight

      console.log('PDF native size:', nativeWidth, nativeHeight)
      console.log('PDF rotation:', rotation)
      console.log('CropBox bounds:', cropX, cropY, cropWidth, cropHeight)
      console.log('Design template saved size:', designWidth, designHeight)
      console.log('Scale factors:', scaleX, scaleY)

      const fields = doc.docTemplate.designTemplate.fields || []

      // 4. Draw fields on top
      for (const field of fields) {
        let textToDraw = field.key
        if (textToDraw === '[name]') textToDraw = doc.recipientName
        else if (textToDraw === '[email]') textToDraw = doc.recipientEmail
        else {
          textToDraw = doc.values?.[field.key] || field.key
        }

        // Embed font
        let fontToUse = await pdfDoc.embedFont('Helvetica')
        if (field.fontWeight === 'bold') {
          fontToUse = await pdfDoc.embedFont('Helvetica-Bold')
        }

        // Convert coordinates using percentages to be extremely robust against unit and sizing mismatches
        const pctX = field.x / designWidth
        const pctY = field.y / designHeight
        const pctWidth = field.width / designWidth

        const fontSize = (field.fontSize || 24) * (cropWidth / designWidth)
        const boxWidth = pctWidth * cropWidth
        
        // Base X and Y coordinates on the physical PDF page
        const x = cropX + (pctX * cropWidth)
        // We use a baseline multiplier of 0.70 (adjusted from 0.77) to shift the text up slightly, correcting the slight downward shift.
        const y = cropY + cropHeight - (pctY * cropHeight) - (fontSize * 0.70)

        // Text width alignment math (case-insensitive align matching)
        const textWidth = fontToUse.widthOfTextAtSize(textToDraw, fontSize)
        let adjustedX = x
        const align = (field.align || 'center').toLowerCase()
        if (align === 'center') {
          adjustedX = x + (boxWidth - textWidth) / 2
        } else if (align === 'right') {
          adjustedX = x + (boxWidth - textWidth)
        }

        if (field.key === '[name]') {
          alert(`DIAGNOSTIC - [name]:\n` +
            `designWidth=${designWidth}, designHeight=${designHeight}\n` +
            `cropWidth=${cropWidth}, cropHeight=${cropHeight}, cropX=${cropX}, cropY=${cropY}\n` +
            `field.x=${field.x}, field.y=${field.y}, field.width=${field.width}\n` +
            `fontSize=${fontSize}, textWidth=${textWidth}\n` +
            `x=${x}, y=${y}, adjustedX=${adjustedX}, align=${align}`
          )
        }

        console.log(`Rendering field [${field.key}] at:`, {
          originalX: field.x,
          originalY: field.y,
          originalWidth: field.width,
          pctX,
          pctY,
          pctWidth,
          boxWidth,
          fontSize,
          x,
          y,
          textWidth,
          adjustedX,
          align
        })

        // Color parsing
        const color = parseColor(field.color || '#111827')

        page.drawText(textToDraw, {
          x: adjustedX,
          y,
          size: fontSize,
          font: fontToUse,
          color: rgb(color.r / 255, color.g / 255, color.b / 255)
        })
      }

      // 5. Save and download
      const modifiedPdfBytes = await pdfDoc.save()
      const blob = new Blob([modifiedPdfBytes], { type: 'application/pdf' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `${doc.recipientName.replace(/\s+/g, '_')}_certificate.pdf`
      link.click()
      URL.revokeObjectURL(link.href)
    } catch (err) {
      console.error('Failed to generate PDF download:', err)
      alert('Could not generate PDF. Please try again.')
    } finally {
      setDownloadingId(null)
    }
  }

  function parseColor(colorStr) {
    if (!colorStr) return { r: 17, g: 24, b: 39 }
    if (colorStr.startsWith('#')) {
      const cleanHex = colorStr.replace('#', '')
      const fullHex = cleanHex.length === 3
        ? cleanHex.split('').map(c => c + c).join('')
        : cleanHex
      const num = parseInt(fullHex, 16)
      return {
        r: (num >> 16) & 255,
        g: (num >> 8) & 255,
        b: num & 255
      }
    }
    if (colorStr.startsWith('rgb')) {
      const match = colorStr.match(/\d+/g)
      if (match && match.length >= 3) {
        return {
          r: parseInt(match[0]),
          g: parseInt(match[1]),
          b: parseInt(match[2])
        }
      }
    }
    return { r: 17, g: 24, b: 39 }
  }

  return (
    <main className="p-10 w-full max-w-7xl mx-auto relative">
      {/* Header */}
      <header className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl font-bold text-zinc-900 tracking-tight">Issued Documents</h2>
          <p className="text-sm text-zinc-700 mt-2 font-medium">
            View, track, and manage all your generated recipient certificates.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-brand-600 text-white rounded-full px-6 py-2.5 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20"
        >
          <Plus size={16} />
          Issue Docs
        </button>
      </header>

      {/* Toolbar / Search */}
      {docs.length > 0 && (
        <div className="mb-6 flex items-center max-w-md bg-white rounded-xl border border-zinc-200 shadow-sm px-3.5 py-2">
          <Search size={18} className="text-zinc-400 mr-2 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search by recipient or template..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-sm text-zinc-900 placeholder-zinc-400 bg-transparent border-none outline-none"
          />
        </div>
      )}

      {loading ? (
        /* Loading Skeleton Table */
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="bg-zinc-50 border-b border-zinc-200 h-12 animate-pulse" />
          <div className="p-6 space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
                <div className="space-y-2 w-1/3">
                  <div className="h-3 bg-zinc-100 rounded-full w-3/4 animate-pulse" />
                  <div className="h-2 bg-zinc-100 rounded-full w-1/2 animate-pulse" />
                </div>
                <div className="h-3 bg-zinc-100 rounded-full w-1/4 animate-pulse" />
                <div className="h-6 bg-zinc-100 rounded-full w-16 animate-pulse" />
                <div className="h-3 bg-zinc-100 rounded-full w-20 animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      ) : docs.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-2xl p-24 text-center border border-zinc-200 shadow-sm">
          <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <FileCheck size={24} className="text-brand-600" />
          </div>
          <h4 className="text-base font-semibold text-zinc-900 mb-2">No documents issued yet</h4>
          <p className="text-sm text-zinc-700 font-medium mb-8 max-w-xs mx-auto">
            Ready to distribute certificates? Generate customized documents for your recipients now.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-brand-600 text-white rounded-full px-6 py-2.5 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20 mx-auto"
          >
            <Plus size={16} />
            Issue Your First Certificate
          </button>
        </div>
      ) : filteredDocs.length === 0 ? (
        /* No Search Results */
        <div className="bg-white rounded-2xl p-16 text-center border border-zinc-200 shadow-sm">
          <p className="text-sm text-zinc-500 font-medium">No results match your search term.</p>
        </div>
      ) : (
        /* Data Table */
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-zinc-50/70 border-b border-zinc-200 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                  <th className="py-4 px-6">Recipient</th>
                  <th className="py-4 px-6">Event / Template</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Issued Date</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-sm">
                {filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-zinc-50/50 transition-colors">
                    {/* Recipient */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-zinc-100 rounded-full flex items-center justify-center text-zinc-600 font-semibold border border-zinc-200">
                          {doc.recipientName ? doc.recipientName.charAt(0).toUpperCase() : '?'}
                        </div>
                        <div>
                          <p className="font-semibold text-zinc-900">{doc.recipientName}</p>
                          <p className="text-xs text-zinc-500 font-medium">{doc.recipientEmail}</p>
                        </div>
                      </div>
                    </td>

                    {/* Event / Template */}
                    <td className="py-4 px-6">
                      <div className="min-w-0">
                        <p className="font-semibold text-zinc-700">
                          {doc.docTemplate?.name}
                        </p>
                        {doc.docTemplate?.designTemplate && (
                          <p className="text-xs text-zinc-400 font-medium">
                            Layout: {doc.docTemplate.designTemplate.name}
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border
                        ${doc.status === 'ISSUED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : doc.status === 'FAILED'
                          ? 'bg-red-50 text-red-700 border-red-100'
                          : 'bg-amber-50 text-amber-700 border-amber-100'
                        }`}
                      >
                        {doc.status === 'ISSUED' && <Sparkles size={10} />}
                        {doc.status}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-4 px-6 text-zinc-500 font-medium whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-zinc-400" />
                        {new Date(doc.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleDownload(doc)}
                        disabled={downloadingId === doc.id}
                        className="inline-flex items-center gap-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 disabled:opacity-50 py-1.5 px-3 rounded-full text-xs font-semibold transition-all border border-brand-100 hover:border-brand-200"
                      >
                        {downloadingId === doc.id ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <Download size={13} />
                        )}
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── ISSUING SETUP MODAL ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-zinc-200 shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100 bg-zinc-50/50">
              <div>
                <h3 className="text-lg font-bold text-zinc-900 leading-tight">Issue Credentials</h3>
                <p className="text-xs text-zinc-500 mt-0.5">Configure recipient format and template blueprint.</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {/* Method selection */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-zinc-500 uppercase tracking-wide">
                  Recipient Add Method
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {/* Manual Entry */}
                  <button
                    onClick={() => setSelectedMethod('manual')}
                    className={`flex items-center justify-center gap-2 border-2 py-3 px-4 rounded-xl text-sm font-semibold transition-all
                      ${selectedMethod === 'manual'
                        ? 'border-brand-500 bg-brand-50/50 text-brand-700 font-bold'
                        : 'border-zinc-200 text-zinc-600 hover:border-zinc-300'
                      }`}
                  >
                    <User size={15} />
                    Manual Add
                  </button>
                  {/* Excel Upload (disabled) */}
                  <div className="flex items-center justify-center gap-2 border border-zinc-200 bg-zinc-50 text-zinc-400 py-3 px-4 rounded-xl text-sm font-medium cursor-not-allowed opacity-60 relative overflow-hidden group">
                    <span className="absolute top-1 right-2 text-[8px] font-bold text-zinc-500 border border-zinc-200 bg-white px-1 rounded-full">
                      Soon
                    </span>
                    <Mail size={15} />
                    Excel Upload
                  </div>
                </div>
              </div>

              {/* Doc Template Dropdown */}
              <div className="space-y-1.5">
                <label htmlFor="doc-select" className="block text-xs font-semibold text-zinc-500 uppercase tracking-wide">
                  Doc Template
                </label>
                {loadingDocTemplates ? (
                  <div className="h-10 bg-zinc-100 animate-pulse rounded-lg" />
                ) : (
                  <select
                    id="doc-select"
                    value={selectedDocId}
                    onChange={(e) => setSelectedDocId(e.target.value)}
                    className="input-default w-full bg-white appearance-none cursor-pointer"
                  >
                    <option value="" disabled>Select a doc template blueprint...</option>
                    {docTemplates.map((dt) => (
                      <option key={dt.id} value={dt.id}>
                        {dt.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-zinc-100 bg-zinc-50/50">
              <button
                onClick={() => setIsModalOpen(false)}
                className="btn-secondary px-5 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleContinue}
                disabled={!selectedDocId || selectedMethod !== 'manual'}
                className="flex items-center gap-1.5 bg-brand-600 text-white rounded-full px-5 py-2 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
