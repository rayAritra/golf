import { createClient } from '@/lib/supabase/server'
import { publishDraw } from '@/lib/draw-engine'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || user.app_metadata?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { drawId } = body
    if (!drawId) return NextResponse.json({ error: 'Missing drawId' }, { status: 400 })

    const result = await publishDraw(drawId)

    return NextResponse.json({ data: result }, { status: 200 })
  } catch (error: unknown) {
    console.error('Publish error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Publish failed' },
      { status: 500 }
    )
  }
}
