import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import prisma from '@/lib/prisma'
import nodemailer from 'nodemailer'

async function getAuthedUser() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) return null
  return { user, supabase }
}

// GET /api/settings/email
export async function GET() {
  const auth = await getAuthedUser()
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { user } = auth

  const settings = await prisma.emailSettings.findUnique({
    where: { ownerId: user.id }
  })

  return NextResponse.json(settings || {})
}

// PUT /api/settings/email
export async function PUT(request) {
  const auth = await getAuthedUser()
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { user } = auth

  const body = await request.json()
  const { host, port, secure, username, password, fromName, fromEmail } = body

  // Basic validation
  if (!host || !port || !username || !password || !fromName || !fromEmail) {
    return NextResponse.json({ error: 'All fields are required.' }, { status: 400 })
  }

  // Verify SMTP connection before saving
  try {
    const transporter = nodemailer.createTransport({
      host,
      port: parseInt(port, 10),
      secure: Boolean(secure),
      auth: {
        user: username,
        pass: password,
      },
    })
    
    await transporter.verify()
  } catch (error) {
    console.error('SMTP Verification failed:', error)
    let friendlyError = error.message || 'Could not connect to SMTP server.'
    
    if (friendlyError.includes('535') || friendlyError.toLowerCase().includes('authentication failed')) {
      friendlyError = "Invalid login credentials. Please double-check your username and password. Note: If you are using Zoho, Gmail, or Outlook with 2FA active, you must generate and use an App-Specific Password."
    } else if (friendlyError.includes('553') || friendlyError.toLowerCase().includes('sender is not allowed to relay')) {
      friendlyError = "The sender address is not allowed. Make sure the username matches your email provider's sender identity."
    }
    
    return NextResponse.json({ 
      error: `Verification failed: ${friendlyError}` 
    }, { status: 400 })
  }

  const settings = await prisma.emailSettings.upsert({
    where: { ownerId: user.id },
    update: {
      host,
      port: parseInt(port, 10),
      secure: Boolean(secure),
      user: username,
      password,
      fromName,
      fromEmail
    },
    create: {
      ownerId: user.id,
      host,
      port: parseInt(port, 10),
      secure: Boolean(secure),
      user: username,
      password,
      fromName,
      fromEmail
    }
  })

  return NextResponse.json(settings)
}
