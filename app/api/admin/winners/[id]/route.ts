import { createAdminClient, createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { sendEmail } from '@/lib/email/resend'
import { VerificationEmail } from '@/lib/email/templates'
import { render } from '@react-email/render'

const patchSchema = z.object({
  status: z.enum(['approved', 'rejected']).optional(),
  payout_status: z.enum(['pending', 'paid']).optional(),
  admin_notes: z.string().optional(),
})

async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.app_metadata?.role !== 'admin') return null
  return user
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const adminUser = await requireAdmin()
    if (!adminUser) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const { id } = await params
    const body = await req.json()
    const result = patchSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json({ error: 'Invalid data', details: result.error.issues }, { status: 400 })
    }

    const supabase = await createAdminClient()

    const updateData: Record<string, unknown> = { ...result.data }
    if (result.data.status) {
      updateData.reviewed_at = new Date().toISOString()
    }

    const { data, error } = await supabase
      .from('winner_verifications')
      .update(updateData)
      .eq('id', id)
      .select('*, users(email, full_name)')
      .single()

    if (error) throw error

    // Send verification status email if status changed
    if (result.data.status && (result.data.status === 'approved' || result.data.status === 'rejected')) {
      const user = data.users as { email?: string; full_name?: string } | null
      if (user?.email) {
        const html = await render(
          VerificationEmail({
            status: result.data.status,
            notes: result.data.admin_notes,
          })
        )
        await sendEmail({
          to: user.email,
          subject: `Your prize verification has been ${result.data.status}`,
          html,
        })
      }
    }

    return NextResponse.json({ data })
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update verification' },
      { status: 500 }
    )
  }
}
