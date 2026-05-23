import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import prisma from '@/lib/prisma'

const BUCKET = 'certify-now'

// GET /api/templates — list current user's templates
export async function GET() {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const templates = await prisma.designTemplate.findMany({
    where: { ownerId: user.id },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      name: true,
      previewPath: true,
      width: true,
      height: true,
      createdAt: true,
      updatedAt: true,
      docTemplates: {
        select: {
          _count: {
            select: { issuedDocs: true }
          }
        }
      }
    }
  })

  const withUrls = templates.map((t) => ({
    id: t.id,
    name: t.name,
    previewPath: t.previewPath,
    width: t.width,
    height: t.height,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
    hasIssuedDocs: t.docTemplates.some(dt => dt._count.issuedDocs > 0),
    previewUrl: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${t.previewPath}`,
  }))

  return NextResponse.json(withUrls)
}

// POST /api/templates — create a new template
export async function POST(request) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { id, name, assetPath, previewPath, fields, width, height } = body

  if (!name || !assetPath || !previewPath) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const template = await prisma.designTemplate.create({
    data: {
      ...(id ? { id } : {}),
      name,
      ownerId: user.id,
      assetPath,
      previewPath,
      fields: fields ?? [],
      width: width ?? 0,
      height: height ?? 0,
    }
  })

  return NextResponse.json(template, { status: 201 })
}
