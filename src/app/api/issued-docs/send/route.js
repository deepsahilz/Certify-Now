import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import prisma from '@/lib/prisma'
import nodemailer from 'nodemailer'
import { getAssetSignedUrl } from '@/lib/storage'
import { PDFDocument, rgb } from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'
import fs from 'fs'
import path from 'path'

const defaultSystemTemplate = {
  subject: 'Your certificate for [event_name]',
  body: `Hi [recipient_name],

Congratulations! You have successfully completed [event_name].

Please find your certificate attached to this email.

Best regards,
CertifyNow Team`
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

const resolvePlaceholders = (text, doc, eventName) => {
  if (!text) return ''
  let resolved = text
    .replaceAll('[recipient_name]', doc.recipientName || '')
    .replaceAll('[recipient_email]', doc.recipientEmail || '')
    .replaceAll('[event_name]', eventName || '')
  
  // Replace custom dynamic fields
  if (doc.values) {
    Object.entries(doc.values).forEach(([key, val]) => {
      if (key) {
        resolved = resolved.replaceAll(key, val || '')
      }
    })
  }
  return resolved
}

// POST /api/issued-docs/send - Generate certificate PDF & send email to recipient
export async function POST(request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { issuedDocId, recipientEmail } = body

    if (!issuedDocId) {
      return NextResponse.json({ error: 'issuedDocId is required.' }, { status: 400 })
    }

    // 1. Fetch IssuedDoc and its parent template details
    const doc = await prisma.issuedDoc.findFirst({
      where: { id: issuedDocId, ownerId: user.id },
      include: {
        docTemplate: {
          include: {
            designTemplate: true,
            emailTemplate: true
          }
        }
      }
    })

    if (!doc) {
      return NextResponse.json({ error: 'Issued document not found.' }, { status: 404 })
    }

    // 2. Update email in database if a new one is provided
    let finalEmail = recipientEmail?.trim() || doc.recipientEmail?.trim()
    if (recipientEmail && recipientEmail.trim() && recipientEmail.trim() !== doc.recipientEmail) {
      const updatedDoc = await prisma.issuedDoc.update({
        where: { id: issuedDocId },
        data: { recipientEmail: recipientEmail.trim() }
      })
      finalEmail = updatedDoc.recipientEmail
      doc.recipientEmail = finalEmail
    }

    if (!finalEmail) {
      return NextResponse.json({ error: 'Recipient email address is required to send emails.' }, { status: 400 })
    }

    // 3. Fetch user SMTP settings
    const smtpSettings = await prisma.emailSettings.findUnique({
      where: { ownerId: user.id }
    })

    if (!smtpSettings) {
      return NextResponse.json({ 
        error: 'SMTP settings not configured. Please configure your email connection in Settings first.' 
      }, { status: 400 })
    }

    // 4. Check if Design Template has original PDF asset
    if (!doc.docTemplate?.designTemplate?.assetPath) {
      return NextResponse.json({ error: 'Linked Design Template is missing PDF asset.' }, { status: 400 })
    }

    // 5. Generate PDF on the server side
    let pdfBytes
    try {
      const signedUrl = await getAssetSignedUrl(doc.docTemplate.designTemplate.assetPath)
      const assetResponse = await fetch(signedUrl)
      const templateArrayBuffer = await assetResponse.arrayBuffer()
      
      const pdfDoc = await PDFDocument.load(templateArrayBuffer)
      pdfDoc.registerFontkit(fontkit)
      const page = pdfDoc.getPage(0)

      const { width: nativeWidth, height: nativeHeight } = page.getSize()
      const rotation = page.getRotation().angle
      const isRotated = rotation === 90 || rotation === 270
      const pageWidth = isRotated ? nativeHeight : nativeWidth
      const pageHeight = isRotated ? nativeWidth : nativeHeight

      const cropBox = page.getCropBox()
      const cropX = cropBox.x || 0
      const cropY = cropBox.y || 0
      let cropWidth = cropBox.width || pageWidth
      let cropHeight = cropBox.height || pageHeight

      if (isRotated) {
        const temp = cropWidth
        cropWidth = cropHeight
        cropHeight = temp
      }

      const designWidth = doc.docTemplate.designTemplate.width || 800
      const designHeight = doc.docTemplate.designTemplate.height || 560

      const fields = doc.docTemplate.designTemplate.fields || []
      
      const fontUrls = {
        'OpenSans': 'fonts/open_sans/OpenSans-Regular.ttf',
        'OpenSans-Bold': 'fonts/open_sans/OpenSans-Bold.ttf',
        'OpenSans-Italic': 'fonts/open_sans/OpenSans-Italic.ttf',
        'OpenSans-BoldItalic': 'fonts/open_sans/OpenSans-BoldItalic.ttf',

        'Poppins': 'fonts/Poppins/Poppins-Regular.ttf',
        'Poppins-Bold': 'fonts/Poppins/Poppins-Bold.ttf',
        'Poppins-Italic': 'fonts/Poppins/Poppins-Italic.ttf',
        'Poppins-BoldItalic': 'fonts/Poppins/Poppins-BoldItalic.ttf',

        'Roboto': 'fonts/roboto/Roboto-Regular.ttf',
        'Roboto-Bold': 'fonts/roboto/Roboto-Bold.ttf',
        'Roboto-Italic': 'fonts/roboto/Roboto-Italic.ttf',
        'Roboto-BoldItalic': 'fonts/roboto/Roboto-BoldItalic.ttf',

        'Sohne': 'fonts/TestSohneBreit-Regular.otf',
        'Sohne-Bold': 'fonts/TestSohneBreit-Black.otf'
      }

      const embeddedFonts = {}

      // Embed fonts dynamically
      for (const field of fields) {
        const textToDraw = (field.key === '[name]')
          ? (doc.recipientName || '')
          : (field.key === '[email]')
            ? (doc.recipientEmail || '')
            : (doc.values?.[field.key] || '')

        // Skip embedding the font if this field has no value to draw
        if (!textToDraw || !textToDraw.trim()) {
          continue
        }

        const family = field.fontFamily || 'OpenSans'
        const isBold = field.fontWeight === 'bold'
        const isItalic = field.fontStyle === 'italic'

        let fontKey = family
        if (isBold && isItalic) fontKey = `${family}-BoldItalic`
        else if (isBold) fontKey = `${family}-Bold`
        else if (isItalic) fontKey = `${family}-Italic`
        
        // Fallback for missing combined variants
        if (!fontUrls[fontKey]) {
          if (isBold) fontKey = `${family}-Bold`
          else if (isItalic) fontKey = `${family}-Italic`
          else fontKey = family

          if (!fontUrls[fontKey]) fontKey = 'OpenSans'
        }

        if (!embeddedFonts[fontKey]) {
          const fontFilePath = path.join(process.cwd(), 'public', fontUrls[fontKey])
          const fontFileBytes = fs.readFileSync(fontFilePath)
          const isOtf = fontUrls[fontKey].endsWith('.otf')
          embeddedFonts[fontKey] = await pdfDoc.embedFont(fontFileBytes, { subset: !isOtf })
        }
      }

      // Draw fields
      for (const field of fields) {
        const textToDraw = (field.key === '[name]')
          ? (doc.recipientName || '')
          : (field.key === '[email]')
            ? (doc.recipientEmail || '')
            : (doc.values?.[field.key] || '')

        // Skip drawing if text is empty or blank
        if (!textToDraw || !textToDraw.trim()) {
          continue
        }

        const family = field.fontFamily || 'OpenSans'
        const isBold = field.fontWeight === 'bold'
        const isItalic = field.fontStyle === 'italic'

        let fontKey = family
        if (isBold && isItalic) fontKey = `${family}-BoldItalic`
        else if (isBold) fontKey = `${family}-Bold`
        else if (isItalic) fontKey = `${family}-Italic`
        
        if (!embeddedFonts[fontKey]) {
          if (isBold) fontKey = `${family}-Bold`
          else if (isItalic) fontKey = `${family}-Italic`
          else fontKey = family

          if (!embeddedFonts[fontKey]) fontKey = 'OpenSans'
        }
        const fontToUse = embeddedFonts[fontKey] || embeddedFonts['OpenSans']

        const fieldLeft = field.x - (field.width / 2)
        const fieldTop = field.y - ((field.fontSize || 24) / 2)

        const pctX = fieldLeft / designWidth
        const pctY = fieldTop / designHeight
        const pctWidth = field.width / designWidth

        const fontSize = (field.fontSize || 24) * (cropWidth / designWidth)
        const boxWidth = pctWidth * cropWidth

        const x = cropX + (pctX * cropWidth)
        const y = cropY + cropHeight - (pctY * cropHeight) - (fontSize * 0.70)

        const textWidth = fontToUse.widthOfTextAtSize(textToDraw, fontSize)
        let adjustedX = x
        const align = (field.align || 'left').toLowerCase()
        if (align === 'center') {
          adjustedX = x + (boxWidth - textWidth) / 2
        } else if (align === 'right') {
          adjustedX = x + (boxWidth - textWidth)
        }

        const color = parseColor(field.color || '#111827')

        page.drawText(textToDraw, {
          x: adjustedX,
          y,
          size: fontSize,
          font: fontToUse,
          color: rgb(color.r / 255, color.g / 255, color.b / 255)
        })
      }

      pdfBytes = await pdfDoc.save()
    } catch (pdfError) {
      console.error('Server PDF generation failed:', pdfError)
      return NextResponse.json({ error: `Failed to compile PDF: ${pdfError.message}` }, { status: 500 })
    }

    // 6. Resolve Subject and Body templates
    const emailTemplate = doc.docTemplate?.emailTemplate || defaultSystemTemplate
    const resolvedSubject = resolvePlaceholders(emailTemplate.subject, doc, doc.docTemplate?.name)
    const resolvedBody = resolvePlaceholders(emailTemplate.body, doc, doc.docTemplate?.name)

    // 7. Dispatch email via nodemailer
    try {
      const transporter = nodemailer.createTransport({
        host: smtpSettings.host,
        port: smtpSettings.port,
        secure: smtpSettings.secure,
        auth: {
          user: smtpSettings.user,
          pass: smtpSettings.password,
        },
      })

      await transporter.sendMail({
        from: `"${smtpSettings.fromName}" <${smtpSettings.fromEmail}>`,
        to: finalEmail,
        subject: resolvedSubject,
        text: resolvedBody,
        attachments: [
          {
            filename: `${doc.recipientName.replace(/\s+/g, '_')}_certificate.pdf`,
            content: Buffer.from(pdfBytes)
          }
        ]
      })

      // Update status to SENT in db on success
      await prisma.issuedDoc.update({
        where: { id: issuedDocId },
        data: { status: 'SENT' }
      })

      return NextResponse.json({ success: true, status: 'SENT' })
    } catch (mailError) {
      console.error('SMTP email delivery failed:', mailError)
      
      // Update status to FAILED in db on SMTP failure
      await prisma.issuedDoc.update({
        where: { id: issuedDocId },
        data: { status: 'FAILED' }
      })

      let friendlyError = mailError.message || 'Check your SMTP configurations.'
      
      if (friendlyError.includes('553') || friendlyError.toLowerCase().includes('sender is not allowed to relay')) {
        friendlyError = "The 'From Email' address in settings does not match your SMTP username, or is not authorized as a sender alias by your email provider."
      } else if (friendlyError.includes('535') || friendlyError.toLowerCase().includes('authentication failed')) {
        friendlyError = "SMTP Authentication failed. Please check your username and password (or use an App-Specific Password if 2FA is active)."
      } else if (friendlyError.includes('550') || friendlyError.toLowerCase().includes('mailbox unavailable')) {
        friendlyError = "The recipient's email address is invalid or rejected by the receiving mail server."
      } else if (friendlyError.includes('554') || friendlyError.toLowerCase().includes('transaction failed')) {
        friendlyError = "Message was rejected by your SMTP server (often due to domain verification or anti-spam rules)."
      }

      return NextResponse.json({ 
        error: `Email delivery failed: ${friendlyError}` 
      }, { status: 400 })
    }

  } catch (error) {
    console.error('Error in send endpoint:', error)
    return NextResponse.json({ error: 'Failed to process email request' }, { status: 500 })
  }
}
