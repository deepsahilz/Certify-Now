import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import prisma from '@/lib/prisma'
import { defaultSystemTemplate } from '../route'

// GET /api/email-templates/[id] - Get a single email template
export async function GET(request, { params }) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    if (id === 'default') {
      return NextResponse.json({ ...defaultSystemTemplate })
    }

    const template = await prisma.emailTemplate.findFirst({
      where: { id, ownerId: user.id }
    })

    if (!template) {
      return NextResponse.json({ error: 'Email template not found.' }, { status: 404 })
    }

    return NextResponse.json({ ...template, isDefault: false, readOnly: false })
  } catch (error) {
    console.error('Error fetching email template:', error)
    return NextResponse.json({ error: 'Failed to fetch email template' }, { status: 500 })
  }
}

// PATCH /api/email-templates/[id] - Update a single email template
export async function PATCH(request, { params }) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    if (id === 'default') {
      return NextResponse.json({ error: 'The default system template is read-only.' }, { status: 400 })
    }

    const body = await request.json()
    const { name, subject, body: emailBody } = body

    const existing = await prisma.emailTemplate.findFirst({
      where: { id, ownerId: user.id }
    })

    if (!existing) {
      return NextResponse.json({ error: 'Email template not found.' }, { status: 404 })
    }

    const updated = await prisma.emailTemplate.update({
      where: { id },
      data: {
        ...(name !== undefined ? { name: name.trim() } : {}),
        ...(subject !== undefined ? { subject: subject.trim() } : {}),
        ...(emailBody !== undefined ? { body: emailBody.trim() } : {})
      }
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error updating email template:', error)
    return NextResponse.json({ error: 'Failed to update email template' }, { status: 500 })
  }
}

// DELETE /api/email-templates/[id] - Delete a single email template
export async function DELETE(request, { params }) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    if (id === 'default') {
      return NextResponse.json({ error: 'The default system template cannot be deleted.' }, { status: 400 })
    }

    const existing = await prisma.emailTemplate.findFirst({
      where: { id, ownerId: user.id }
    })

    if (!existing) {
      return NextResponse.json({ error: 'Email template not found.' }, { status: 404 })
    }

    // Set referencing DocTemplates emailTemplateId to null before deleting (Prisma ON DELETE SET NULL handles this, but let's be safe)
    await prisma.emailTemplate.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting email template:', error)
    return NextResponse.json({ error: 'Failed to delete email template' }, { status: 500 })
  }
}
