import { createClient } from '@/lib/supabase/server'
import { runDrawSimulation } from '@/lib/draw-engine'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user || user.app_metadata?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { drawId } = await req.json()
    if (!drawId) {
      return NextResponse.json({ error: 'Missing drawId' }, { status: 400 })
    }

    const data = await runDrawSimulation(drawId)
    return NextResponse.json({ data }, { status: 200 })
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to simulate draw' },
      { status: 500 }
    )
  }
}
