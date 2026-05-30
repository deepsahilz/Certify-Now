import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import prisma from '@/lib/prisma'

async function getAuthedUser() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) return null
  return { user, supabase }
}

// GET /api/settings/profile
export async function GET() {
  const auth = await getAuthedUser()
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { user } = auth

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id }
  })

  return NextResponse.json(dbUser || {})
}

// PUT /api/settings/profile
export async function PUT(request) {
  const auth = await getAuthedUser()
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { user } = auth

  try {
    const body = await request.json()
    const { name } = body

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Organization name is required.' }, { status: 400 })
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { name: name.trim() }
    })

    return NextResponse.json(updatedUser)
  } catch (error) {
    console.error('Failed to update profile settings:', error)
    return NextResponse.json({ error: 'Failed to update profile settings.' }, { status: 500 })
  }
}
