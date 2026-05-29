import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import prisma from '@/lib/prisma'

export const defaultSystemTemplate = {
  id: 'default',
  name: 'Default System Email',
  subject: 'Your certificate for [event_name]',
  body: `Hi [recipient_name],

Congratulations! You have successfully completed [event_name].

Please find your certificate attached to this email.

Best regards,
CertifyNow Team`,
  isDefault: true,
  readOnly: true,
  createdAt: new Date('2026-01-01T00:00:00.000Z').toISOString(),
  updatedAt: new Date('2026-01-01T00:00:00.000Z').toISOString(),
}

// GET /api/email-templates - List all email templates for the logged-in user
export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const customTemplates = await prisma.emailTemplate.findMany({
      where: { ownerId: user.id },
      orderBy: { updatedAt: 'desc' }
    })

    // Prepend the system default template to the list of user templates
    return NextResponse.json([
      { ...defaultSystemTemplate },
      ...customTemplates.map(t => ({ ...t, isDefault: false, readOnly: false }))
    ])
  } catch (error) {
    console.error('Error fetching email templates:', error)
    return NextResponse.json({ error: 'Failed to fetch email templates' }, { status: 500 })
  }
}

// POST /api/email-templates - Create a new email template
export async function POST(request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, subject, body: emailBody } = body

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Template name is required.' }, { status: 400 })
    }
    if (!subject || !subject.trim()) {
      return NextResponse.json({ error: 'Email subject is required.' }, { status: 400 })
    }
    if (!emailBody || !emailBody.trim()) {
      return NextResponse.json({ error: 'Email body is required.' }, { status: 400 })
    }

    const newTemplate = await prisma.emailTemplate.create({
      data: {
        name: name.trim(),
        subject: subject.trim(),
        body: emailBody.trim(),
        ownerId: user.id
      }
    })

    return NextResponse.json(newTemplate, { status: 201 })
  } catch (error) {
    console.error('Error creating email template:', error)
    return NextResponse.json({ error: 'Failed to create email template' }, { status: 500 })
  }
}
