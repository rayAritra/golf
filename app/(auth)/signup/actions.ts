"use server"
import { createAdminClient, createClient } from '@/lib/supabase/server'
import { getStripeAdmin } from '@/lib/stripe/admin'
import { getAppUrl, getMockRenewalDate, getMockStripeIds, getStripePriceId, isStripeMockMode } from '@/lib/stripe/config'
import { isMockAuthMode, setMockSession } from '@/lib/mock-auth'
import { sendEmail } from '@/lib/email/resend'
import { WelcomeEmail } from '@/lib/email/templates'
import { render } from '@react-email/render'
import { redirect } from 'next/navigation'
import type { User } from '@supabase/supabase-js'

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

async function upsertUserProfile(user: User, profile: {
  email: string
  name: string
  charityId: string
  plan: string
}) {
  const payload = {
    id: user.id,
    email: profile.email,
    full_name: profile.name,
    selected_charity_id: isUuid(profile.charityId) ? profile.charityId : null,
    subscription_plan: profile.plan === 'monthly' || profile.plan === 'yearly' ? profile.plan : null,
    subscription_status: 'inactive' as const,
  }

  const supabase = await createClient()
  const { error: userError } = await supabase
    .from('users')
    .upsert(payload, { onConflict: 'id' })

  if (!userError) {
    return true
  }

  try {
    const adminSupabase = await createAdminClient()
    const { error: adminError } = await adminSupabase
      .from('users')
      .upsert(payload, { onConflict: 'id' })

    return !adminError
  } catch {
    return false
  }
}

async function activateMockSubscription(userId: string, plan: string) {
  const { customerId, subscriptionId } = getMockStripeIds(userId)

  const payload = {
    stripe_customer_id: customerId,
    stripe_subscription_id: subscriptionId,
    subscription_status: 'active' as const,
    subscription_plan: plan === 'monthly' || plan === 'yearly' ? plan : null,
    subscription_renewal_date: getMockRenewalDate(plan),
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('users')
    .update(payload)
    .eq('id', userId)

  if (!error) {
    return true
  }

  try {
    const adminSupabase = await createAdminClient()
    const { error: adminError } = await adminSupabase
      .from('users')
      .update(payload)
      .eq('id', userId)

    return !adminError
  } catch {
    return false
  }
}

function isRecoverableSignupError(message: string | undefined) {
  const normalized = (message || '').toLowerCase()

  return normalized.includes('email rate limit exceeded') ||
    normalized.includes('user already registered') ||
    normalized.includes('already been registered')
}

export async function createCheckoutSession(formData: FormData) {
  const email = formData.get('email') as string
  const name = formData.get('name') as string
  const password = formData.get('password') as string
  const charityId = formData.get('charityId') as string
  const plan = formData.get('plan') as string

  const priceId = getStripePriceId(plan)
  const isMockMode = isStripeMockMode()

  if (!email || !name || !password || !charityId || !plan || (!isMockMode && !priceId)) {
    return { error: 'Missing required fields' }
  }

  const supabase = await createClient()
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name },
    },
  })

  let user = authData.user
  let hasSession = Boolean(authData.session)

  if (authError || !user) {
    if (!isRecoverableSignupError(authError?.message)) {
      return { error: authError?.message || 'Unable to create account' }
    }

    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (!signInData.user) {
      if (isMockAuthMode()) {
        await setMockSession({
          id: crypto.randomUUID(),
          email,
          name,
          plan: plan === 'yearly' ? 'yearly' : 'monthly',
        })

        redirect(`${getAppUrl()}/dashboard?setup=complete&mockBilling=true&mockAuth=true`)
      }

      const fallbackMessage = authError?.message?.toLowerCase().includes('email rate limit exceeded')
        ? 'Supabase email signup is rate limited right now. If this email was already created, try logging in. Otherwise use a different email or disable email confirmations in Supabase Auth.'
        : signInError?.message || authError?.message || 'Unable to create account'

      return { error: fallbackMessage }
    }

    user = signInData.user
    hasSession = Boolean(signInData.session)
  }

  if (!hasSession) {
    const { data: signInData } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    hasSession = Boolean(signInData.session)
  }

  await upsertUserProfile(user, { email, name, charityId, plan })

  try {
    const html = await render(WelcomeEmail({ name }))
    await sendEmail({
      to: email,
      subject: 'Welcome to ImpactGolf!',
      html,
    })
  } catch (emailErr) {
    console.error('Welcome email failed:', emailErr)
  }

  if (isMockMode) {
    const activated = await activateMockSubscription(user.id, plan)

    if (!hasSession) {
      redirect(`${getAppUrl()}/login?message=Account created. Please sign in to continue.`)
    }

    if (!activated) {
      return { error: 'Your account was created, but local subscription setup could not finish. Please sign in and try again.' }
    }

    redirect(`${getAppUrl()}/dashboard?setup=complete&mockBilling=true`)
  }

  if (!hasSession) {
    redirect(`${getAppUrl()}/login?message=Account created. Please verify your email, then sign in to continue.`)
  }

  const stripe = getStripeAdmin()
  const customer = await stripe.customers.create({
    email,
    name,
    metadata: { supabase_uid: user.id },
  })

  await supabase
    .from('users')
    .update({ stripe_customer_id: customer.id })
    .eq('id', user.id)

  const session = await stripe.checkout.sessions.create({
    customer: customer.id,
    payment_method_types: ['card'],
    line_items: [{ price: priceId!, quantity: 1 }],
    mode: 'subscription',
    success_url: `${getAppUrl()}/dashboard?setup=complete`,
    cancel_url: `${getAppUrl()}/signup?step=3&canceled=true`,
    client_reference_id: user.id,
    metadata: { supabase_uid: user.id },
  })

  if (!session.url) {
    return { error: 'Failed to create Stripe session' }
  }

  redirect(session.url)
}
