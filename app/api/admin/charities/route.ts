import { createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createAdminClient()
    const data = await request.json()

    const { error } = await supabase.from('charities').insert(data)
    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create charity' },
      { status: 500 }
    )
  }
}
