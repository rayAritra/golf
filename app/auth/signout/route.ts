import { createClient } from '@/lib/supabase/server'
import { clearMockSession } from '@/lib/mock-auth'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  await supabase.auth.signOut()
  await clearMockSession()

  const redirectUrl = new URL('/login', request.url)
  return NextResponse.redirect(redirectUrl, { status: 303 })
}
