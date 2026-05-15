import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

const BUCKET = 'certify-now'

// GET /api/templates/asset-url?path=template-assets/{userId}/{templateId}.pdf
export async function GET(request) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const path = searchParams.get('path')

  if (!path) {
    return NextResponse.json({ error: 'Missing path' }, { status: 400 })
  }

  // Ensure user can only access their own assets
  if (!path.startsWith(`template-assets/${user.id}/`)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, 300) // 5 minutes

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ url: data.signedUrl })
}
