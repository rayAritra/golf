import { createAdminClient, createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'

async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.app_metadata?.role !== 'admin') return null
  return user
}

export async function GET() {
  const user = await requireAdmin()
  if (!user) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const supabase = await createAdminClient()
  const { data, error } = await supabase
    .from('draws')
    .select('*, prize_pools(*)')
    .order('draw_month', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data })
}

const createDrawSchema = z.object({
  draw_month: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  draw_type: z.enum(['random', 'algorithmic']),
  weight_direction: z.enum(['most_frequent', 'least_frequent']).optional(),
})

export async function POST(req: Request) {
  const user = await requireAdmin()
  if (!user) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const result = createDrawSchema.safeParse(body)
  if (!result.success) {
    return NextResponse.json({ error: 'Invalid data', details: result.error.issues }, { status: 400 })
  }

  const supabase = await createAdminClient()

  const insertData: Record<string, unknown> = {
    draw_month: result.data.draw_month,
    draw_type: result.data.draw_type,
    status: 'draft',
  }
  if (result.data.weight_direction) {
    insertData.weight_direction = result.data.weight_direction
  }

  const { data, error } = await supabase.from('draws').insert(insertData).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data }, { status: 201 })
}
