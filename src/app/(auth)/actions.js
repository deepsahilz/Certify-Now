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
    return { 
      error: error.message,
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
    return { 
      error: error.message,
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

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/login')
}
