import api from '@/lib/axios'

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

export async function generateAndDownloadCertificate(doc) {
  if (!doc.docTemplate?.designTemplate?.assetPath) {
    throw new Error('Template asset path not found.')
  }

  // 1. Get signed URL for the background PDF
  const sigRes = await api.get(`/api/templates/asset-url?path=${encodeURIComponent(doc.docTemplate.designTemplate.assetPath)}`)
  const { url } = sigRes.data

  // 2. Fetch the PDF file as arrayBuffer
  const response = await fetch(url)
  const pdfBytes = await response.arrayBuffer()

  // 3. Load pdf-lib and initialize PDFDoc
  const { PDFDocument, rgb } = await import('pdf-lib')
  const fontkit = (await import('@pdf-lib/fontkit')).default
  const pdfDoc = await PDFDocument.load(pdfBytes)
  pdfDoc.registerFontkit(fontkit)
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

  // 4. Load all required fonts dynamically based on field usage
  const fontUrls = {
    'OpenSans': '/fonts/OpenSans.ttf',
    'OpenSans-Bold': '/fonts/OpenSans.ttf', // We only have regular, fallback to it
    'Sohne': '/fonts/TestSohneBreit-Regular.otf',
    'Sohne-Bold': '/fonts/TestSohneBreit-Black.otf'
  }

  const embeddedFonts = {}
  for (const field of fields) {
    const family = field.fontFamily || 'OpenSans'
    const isBold = field.fontWeight === 'bold'
    let fontKey = family
    if (isBold) fontKey = `${family}-Bold`
    
    // Fallback if not found
    if (!fontUrls[fontKey]) fontKey = 'OpenSans'

    if (!embeddedFonts[fontKey]) {
      const url = fontUrls[fontKey]
      const fontBytes = await fetch(`${window.location.origin}${url}`).then(r => r.arrayBuffer())
      embeddedFonts[fontKey] = await pdfDoc.embedFont(fontBytes, { subset: true })
    }
  }

  for (const field of fields) {
    let textToDraw = field.key
    if (textToDraw === '[name]') textToDraw = doc.recipientName
    else if (textToDraw === '[email]') textToDraw = doc.recipientEmail
    else {
      textToDraw = doc.values?.[field.key] || field.key
    }

    // Determine which embedded font to use
    const family = field.fontFamily || 'OpenSans'
    const isBold = field.fontWeight === 'bold'
    let fontKey = family
    if (isBold) fontKey = `${family}-Bold`
    if (!embeddedFonts[fontKey]) fontKey = 'OpenSans'
    
    const fontToUse = embeddedFonts[fontKey]

    // Fabric.js v6+ saves obj.left/top as CENTER of object (not top-left).
    // Convert to top-left corner before mapping to PDF coordinates.
    const fieldLeft = field.x - (field.width / 2)
    const fieldTop = field.y - ((field.fontSize || 24) / 2)

    // Convert coordinates using percentages
    const pctX = fieldLeft / designWidth
    const pctY = fieldTop / designHeight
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
    const align = (field.align || 'left').toLowerCase()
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
}
