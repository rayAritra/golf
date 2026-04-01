import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { selected_charity_id, charity_contribution_percentage } = body

    const updates: {
      selected_charity_id?: string | null
      charity_contribution_percentage?: number
    } = {}
    if (selected_charity_id !== undefined) updates.selected_charity_id = selected_charity_id
    if (charity_contribution_percentage !== undefined) {
      if (charity_contribution_percentage < 10 || charity_contribution_percentage > 100) {
        return NextResponse.json({ error: 'Percentage must be between 10 and 100' }, { status: 400 })
      }
      updates.charity_contribution_percentage = charity_contribution_percentage
    }

    const { error: updateError } = await supabase
      .from('users')
      .update(updates)
      .eq('id', user.id)

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
