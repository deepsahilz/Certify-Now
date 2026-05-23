import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import prisma from '@/lib/prisma'
import { deleteTemplateFiles } from '@/lib/storage'

const BUCKET = 'certify-now'

async function getAuthedUser() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) return null
  return { user, supabase }
}

// GET /api/templates/[id]
export async function GET(request, { params }) {
  const { id } = await params
  const auth = await getAuthedUser()
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { user, supabase } = auth

  const template = await prisma.designTemplate.findUnique({
    where: { id },
    include: {
      docTemplates: {
        include: {
          _count: {
            select: { issuedDocs: true }
          }
        }
      }
    }
  })

  if (!template || template.ownerId !== user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const { data: signedData } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(template.assetPath, 300)

  const issuedCount = template.docTemplates.reduce((sum, docTpl) => sum + docTpl._count.issuedDocs, 0)
  const hasIssuedDocs = issuedCount > 0

  return NextResponse.json({
    ...template,
    hasIssuedDocs,
    assetUrl: signedData?.signedUrl ?? null,
    previewUrl: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${template.previewPath}`,
  })
}

// PATCH /api/templates/[id]
export async function PATCH(request, { params }) {
  const { id } = await params
  const auth = await getAuthedUser()
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { user } = auth

  const template = await prisma.designTemplate.findUnique({ where: { id } })
  if (!template || template.ownerId !== user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const body = await request.json()
  const { name, fields, previewPath, width, height } = body

  const updated = await prisma.designTemplate.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(fields !== undefined && { fields }),
      ...(previewPath !== undefined && { previewPath }),
      ...(width !== undefined && { width }),
      ...(height !== undefined && { height }),
    }
  })

  return NextResponse.json(updated)
}

// DELETE /api/templates/[id]
export async function DELETE(request, { params }) {
  const { id } = await params
  const auth = await getAuthedUser()
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { user } = auth

  const template = await prisma.designTemplate.findUnique({ where: { id } })
  if (!template || template.ownerId !== user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  await deleteTemplateFiles(template.assetPath, template.previewPath)
  await prisma.designTemplate.delete({ where: { id } })

  return NextResponse.json({ success: true })
}
