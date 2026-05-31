import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import prisma from '@/lib/prisma'

function generateUniqueId(idField) {
  if (!idField) return ''
  const prefix = idField.idPrefix || ''
  const len = idField.idLength ?? 8
  const isNumeric = idField.idType === 'numeric'
  const chars = isNumeric ? '0123456789' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let suffix = ''
  for (let i = 0; i < len; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return (prefix + suffix).toUpperCase()
}

// GET /api/issued-docs — list current user's issued docs
export async function GET() {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const issuedDocs = await prisma.issuedDoc.findMany({
    where: { ownerId: user.id },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      recipientName: true,
      recipientEmail: true,
      status: true,
      values: true,
      createdAt: true,
      docTemplate: {
        select: {
          id: true,
          name: true,
          designTemplate: {
            select: {
              id: true,
              name: true,
              fields: true,
              assetPath: true,
              width: true,
              height: true
            }
          }
        }
      }
    }
  })

  return NextResponse.json(issuedDocs)
}

// POST /api/issued-docs — bulk issue docs
export async function POST(request) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { docTemplateId, recipients } = body

  if (!docTemplateId) {
    return NextResponse.json({ error: 'docTemplateId is required' }, { status: 400 })
  }

  if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
    return NextResponse.json({ error: 'recipients list is required and cannot be empty' }, { status: 400 })
  }

  // Verify the doc template belongs to the user
  const docTemplate = await prisma.docTemplate.findFirst({
    where: { id: docTemplateId, ownerId: user.id },
    include: { designTemplate: true }
  })

  if (!docTemplate) {
    return NextResponse.json({ error: 'Doc Template not found' }, { status: 404 })
  }

  const fields = docTemplate.designTemplate?.fields || [];
  const parsedFields = typeof fields === 'string' ? JSON.parse(fields) : fields;
  const idField = Array.isArray(parsedFields) ? parsedFields.find(f => f.key === '[id]') : null;

  // Map input to prisma create data
  const data = recipients.map((r) => {
    const values = r.values || {}
    if (idField && (!values['[id]'] || !values['[id]'].trim())) {
      values['[id]'] = generateUniqueId(idField)
    }
    return {
      recipientName: r.recipientName?.trim() || '',
      recipientEmail: r.recipientEmail?.trim() || '',
      status: 'ISSUED',
      values,
      docTemplateId,
      ownerId: user.id
    }
  })

  const createdDocs = await prisma.$transaction(
    data.map((item) => prisma.issuedDoc.create({ data: item }))
  )

  return NextResponse.json({ 
    success: true, 
    count: createdDocs.length, 
    docs: createdDocs.map(d => ({ id: d.id, recipientEmail: d.recipientEmail, recipientName: d.recipientName }))
  }, { status: 201 })
}
