'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import prisma from '@/lib/prisma'

export async function login(prevState, formData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email'),
    password: formData.get('password'),
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    let friendlyError = error.message
    if (
      error.status === 429 ||
      error.message?.toLowerCase().includes('rate limit') ||
      error.message?.toLowerCase().includes('security purposes') ||
      error.message?.toLowerCase().includes('once every')
    ) {
      friendlyError = "Too many login attempts. Please wait a moment or continue with Google instead."
    }
    return { 
      error: friendlyError,
      email: data.email,
    }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function signup(prevState, formData) {
  const supabase = await createClient()

  const name = formData.get('name')
  const email = formData.get('email')
  const password = formData.get('password')

  const { data: authData, error } = await supabase.auth.signUp({
    email,
    password,
  })

  if (error) {
    console.error("Signup error:", error)
    let friendlyError = error.message
    if (
      error.status === 429 ||
      error.message?.toLowerCase().includes('rate limit') ||
      error.message?.toLowerCase().includes('security purposes') ||
      error.message?.toLowerCase().includes('once every')
    ) {
      friendlyError = "Too many registration attempts. Please wait a moment or continue with Google instead."
    }
    return { 
      error: friendlyError,
      email,
      name,
    }
  }

  // Create corresponding user in our Prisma database
  if (authData?.user) {
    try {
      await prisma.user.create({
        data: {
          id: authData.user.id, // Keep IDs synced
          name: name || email.split('@')[0],
          email: email,
        }
      })
    } catch (dbError) {
      console.error("Database sync error:", dbError)
      // In production, you might want to handle this gracefully
      return { error: "Failed to create user profile. Please try again." }
    }
  }

  // If email confirmation is enabled, the session will be null on signup
  if (!authData?.session) {
    return {
      message: "Registration successful! Please check your email to confirm your account."
    }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/login')
}
