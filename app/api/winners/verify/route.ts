import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// GET: Admin fetches all verifications
export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || user.app_metadata?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const adminSupabase = await createAdminClient()
    const { data, error } = await adminSupabase
      .from('winner_verifications')
      .select('*, users(full_name, email), draw_entries(prize_amount, match_count, draws(draw_month))')
      .order('submitted_at', { ascending: false })

    if (error) throw error
    return NextResponse.json({ data })
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load winner verifications' },
      { status: 500 }
    )
  }
}

// POST: User submits a winner verification with proof screenshot
export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { draw_entry_id, proof_screenshot_url } = await request.json()

    if (!draw_entry_id || !proof_screenshot_url) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Verify ownership of the draw entry
    const { data: entry, error: entryError } = await supabase
      .from('draw_entries')
      .select('user_id')
      .eq('id', draw_entry_id)
      .single()

    if (entryError || !entry || entry.user_id !== user.id) {
      return NextResponse.json({ error: 'Invalid draw entry' }, { status: 400 })
    }

    const { error: verificationError } = await supabase
      .from('winner_verifications')
      .insert({
        draw_entry_id,
        user_id: user.id,
        proof_screenshot_url,
        status: 'pending',
      })

    if (verificationError) {
      return NextResponse.json({ error: verificationError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
