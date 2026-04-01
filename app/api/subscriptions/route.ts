import { createClient, createAdminClient } from '@/lib/supabase/server'
import { getStripeAdmin } from '@/lib/stripe/admin'
import { getAppUrl, getMockRenewalDate, getMockStripeIds, getStripePriceId, isStripeMockMode } from '@/lib/stripe/config'
import { NextResponse } from 'next/server'

// POST: Create a new checkout session for reactivation
export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const plan = typeof body.plan === 'string' ? body.plan : 'monthly'
    const priceId = typeof body.priceId === 'string' ? body.priceId : getStripePriceId(plan)
    const isMockMode = isStripeMockMode()
    if (!isMockMode && !priceId) return NextResponse.json({ error: 'Missing priceId' }, { status: 400 })

    const { data: profile } = await supabase
      .from('users').select('stripe_customer_id').eq('id', user.id).single()

    if (isMockMode) {
      const { customerId, subscriptionId } = getMockStripeIds(user.id)

      await supabase
        .from('users')
        .update({
          stripe_customer_id: profile?.stripe_customer_id || customerId,
          stripe_subscription_id: subscriptionId,
          subscription_status: 'active',
          subscription_plan: plan,
          subscription_renewal_date: getMockRenewalDate(plan),
        })
        .eq('id', user.id)

      const adminSupabase = await createAdminClient()
      await adminSupabase.from('subscription_events').insert({
        user_id: user.id,
        event_type: 'mock_subscription_activated',
      })

      return NextResponse.json({ url: `${getAppUrl()}/dashboard?setup=complete&mockBilling=true` })
    }

    const stripe = getStripeAdmin()

    // Create or reuse Stripe customer
    let customerId = profile?.stripe_customer_id
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabase_uid: user.id },
      })
      customerId = customer.id
      await supabase.from('users').update({ stripe_customer_id: customerId }).eq('id', user.id)
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{ price: priceId!, quantity: 1 }],
      mode: 'subscription',
      success_url: `${getAppUrl()}/dashboard?setup=complete`,
      cancel_url: `${getAppUrl()}/dashboard`,
      client_reference_id: user.id,
    })

    return NextResponse.json({ url: session.url })
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Subscription checkout failed' },
      { status: 500 }
    )
  }
}

// DELETE: Cancel the user's active subscription
export async function DELETE() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase
      .from('users')
      .select('stripe_subscription_id')
      .eq('id', user.id)
      .single()

    if (!profile?.stripe_subscription_id) {
      return NextResponse.json({ error: 'No active subscription found' }, { status: 400 })
    }

    if (isStripeMockMode()) {
      await supabase
        .from('users')
        .update({
          subscription_status: 'cancelled',
          subscription_renewal_date: null,
        })
        .eq('id', user.id)

      const adminSupabase = await createAdminClient()
      await adminSupabase.from('subscription_events').insert({
        user_id: user.id,
        event_type: 'mock_cancellation_requested',
      })

      return NextResponse.json({ success: true })
    }

    const stripe = getStripeAdmin()

    // Cancel at period end so the user keeps access until renewal date
    await stripe.subscriptions.update(profile.stripe_subscription_id, {
      cancel_at_period_end: true,
    })

    const adminSupabase = await createAdminClient()
    await adminSupabase.from('subscription_events').insert({
      user_id: user.id,
      event_type: 'cancellation_requested',
    })

    return NextResponse.json({ success: true })
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Subscription cancellation failed' },
      { status: 500 }
    )
  }
}
