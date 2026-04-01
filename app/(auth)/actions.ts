'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function login(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    redirect('/login?error=Could not authenticate user')
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function signup(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const fullName = formData.get('fullName') as string

  const supabase = await createClient()

  const { error, data } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      }
    }
  })

  if (error) {
    redirect('/signup?error=Could not create user')
  }

  // Next steps logic (Stripe Checkout) handles their user table row population via webhook.
  // But we usually populate `users` extension row via trigger or manually here. 
  // Let's manually create it since trigger isn't explicitly defined for auth.users in the SQL schema provided (Wait, 001_initial_schema.sql doesn't have an auth.users trigger).
  if (data.user) {
    await supabase.from('users').insert({
      id: data.user.id,
      full_name: fullName,
      email: email,
      subscription_status: 'inactive'
    })
  }

  // Redirect to plan selection or dashboard
  revalidatePath('/', 'layout')
  redirect('/dashboard')
}
