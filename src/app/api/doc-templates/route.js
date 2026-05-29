import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import prisma from '@/lib/prisma'

const BUCKET = 'certify-now'

// GET /api/doc-templates — list current user's doc templates
export async function GET() {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const docTemplates = await prisma.docTemplate.findMany({
    where: { ownerId: user.id },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      name: true,
      description: true,
      emailTemplateId: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: { issuedDocs: true }
      },
      designTemplate: {
        select: {
          id: true,
          name: true,
          previewPath: true,
        }
      },
      emailTemplate: {
        select: {
          id: true,
          name: true,
        }
      }
    }
  })

  const withUrls = docTemplates.map((dt) => ({
    ...dt,
    designTemplate: dt.designTemplate
      ? {
          ...dt.designTemplate,
          previewUrl: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${dt.designTemplate.previewPath}`,
        }
      : null,
    issuedCount: dt._count?.issuedDocs || 0
  }))

  return NextResponse.json(withUrls)
}

// POST /api/doc-templates — create a new doc template
export async function POST(request) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { name, description, designTemplateId, emailTemplateId } = body

  if (!name || !name.trim()) {
    return NextResponse.json({ error: 'Event name is required' }, { status: 400 })
  }

  const docTemplate = await prisma.docTemplate.create({
    data: {
      name: name.trim(),
      description: description?.trim() || null,
      ownerId: user.id,
      designTemplateId: designTemplateId || null,
      emailTemplateId: emailTemplateId || null,
    },
    include: {
      designTemplate: {
        select: { id: true, name: true, previewPath: true }
      },
      emailTemplate: {
        select: { id: true, name: true }
      }
    }
  })

  return NextResponse.json(docTemplate, { status: 201 })
}
