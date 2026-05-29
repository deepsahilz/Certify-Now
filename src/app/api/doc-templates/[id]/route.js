import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import prisma from '@/lib/prisma'

const BUCKET = 'certify-now'

async function getAuthenticatedUser() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) return null
  return user
}

// GET /api/doc-templates/[id]
export async function GET(request, { params }) {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params

  const docTemplate = await prisma.docTemplate.findFirst({
    where: { id, ownerId: user.id },
    include: {
      designTemplate: {
        select: { id: true, name: true, previewPath: true, fields: true, assetPath: true, width: true, height: true }
      },
      emailTemplate: {
        select: { id: true, name: true, subject: true, body: true }
      }
    }
  })

  if (!docTemplate) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const withUrl = {
    ...docTemplate,
    designTemplate: docTemplate.designTemplate
      ? {
          ...docTemplate.designTemplate,
          previewUrl: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${docTemplate.designTemplate.previewPath}`,
        }
      : null,
  }

  return NextResponse.json(withUrl)
}

// PATCH /api/doc-templates/[id]
export async function PATCH(request, { params }) {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await request.json()
  const { name, description, designTemplateId, emailTemplateId } = body

  const existing = await prisma.docTemplate.findFirst({ where: { id, ownerId: user.id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const updated = await prisma.docTemplate.update({
    where: { id },
    data: {
      ...(name !== undefined ? { name: name.trim() } : {}),
      ...(description !== undefined ? { description: description?.trim() || null } : {}),
      ...(designTemplateId !== undefined ? { designTemplateId: designTemplateId || null } : {}),
      ...(emailTemplateId !== undefined ? { emailTemplateId: emailTemplateId || null } : {}),
    },
    include: {
      designTemplate: {
        select: { id: true, name: true, previewPath: true, fields: true, assetPath: true, width: true, height: true }
      },
      emailTemplate: {
        select: { id: true, name: true }
      }
    }
  })

  return NextResponse.json(updated)
}

// DELETE /api/doc-templates/[id]
export async function DELETE(request, { params }) {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params

  const existing = await prisma.docTemplate.findFirst({ where: { id, ownerId: user.id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await prisma.docTemplate.delete({ where: { id } })

  return NextResponse.json({ success: true })
}
