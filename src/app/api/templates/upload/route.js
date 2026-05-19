import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

const BUCKET = 'certify-now'
const MAX_SIZE_BYTES = 2 * 1024 * 1024 // 2MB

// POST /api/templates/upload
export async function POST(request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file')
    const templateId = formData.get('templateId')
    const type = formData.get('type') // 'asset' or 'preview'

    if (!file || !templateId || !type) {
      return NextResponse.json({ error: 'Missing file, templateId, or type' }, { status: 400 })
    }

    if (type === 'asset') {
      if (file.type !== 'application/pdf') {
        return NextResponse.json({ error: 'Only PDF files are allowed' }, { status: 400 })
      }
      if (file.size > MAX_SIZE_BYTES) {
        return NextResponse.json({ error: 'File too large. Max 2MB.' }, { status: 400 })
      }

      const path = `template-assets/${user.id}/${templateId}.pdf`
      const arrayBuffer = await file.arrayBuffer()
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, arrayBuffer, { contentType: 'application/pdf', upsert: true })

      if (error) {
        console.error('Supabase asset upload error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
      return NextResponse.json({ path })
    }

    if (type === 'preview') {
      const path = `template-previews/${user.id}/${templateId}.png`
      const arrayBuffer = await file.arrayBuffer()
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, arrayBuffer, { contentType: 'image/png', upsert: true })

      if (error) {
        console.error('Supabase preview upload error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
      return NextResponse.json({ path })
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  } catch (err) {
    console.error('Upload route unhandled error:', err)
    return NextResponse.json({ message: err.message || 'Internal server error' }, { status: 500 })
  }
}
