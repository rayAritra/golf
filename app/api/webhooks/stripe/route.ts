import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { getStripeAdmin } from '@/lib/stripe/admin'
import { getStripeWebhookSecret, isStripeMockMode } from '@/lib/stripe/config'
import { createAdminClient } from '@/lib/supabase/server'
import { sendEmail } from '@/lib/email/resend'
import { SubscriptionEmail, PaymentFailedEmail } from '@/lib/email/templates'
import { render } from '@react-email/render'
import Stripe from 'stripe'

export async function POST(req: Request) {
  if (isStripeMockMode()) {
    return new NextResponse('Stripe webhook ignored in mock mode', { status: 200 })
  }

  const body = await req.text()
  const signature = (await headers()).get('Stripe-Signature') as string
  const webhookSecret = getStripeWebhookSecret()
  const stripe = getStripeAdmin()

  let event: Stripe.Event

  try {
    if (!webhookSecret) {
      return new NextResponse('Missing Stripe webhook secret', { status: 500 })
    }

    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Invalid webhook signature'
    console.error(`Webhook Error: ${message}`)
    return new NextResponse(`Webhook Error: ${message}`, { status: 400 })
  }

  const supabase = await createAdminClient()

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const status =
          subscription.status === 'active' || subscription.status === 'trialing'
            ? 'active'
            : subscription.status === 'canceled'
            ? 'cancelled'
            : subscription.status === 'unpaid' || subscription.status === 'past_due'
            ? 'lapsed'
            : 'inactive'

        const plan = subscription.items.data[0].plan.interval === 'year' ? 'yearly' : 'monthly'

        await supabase
          .from('users')
          .update({
            subscription_status: status,
            subscription_plan: plan,
            subscription_renewal_date: new Date((subscription.items.data[0]?.current_period_end ?? 0) * 1000).toISOString(),
            stripe_subscription_id: subscription.id,
          })
          .eq('stripe_customer_id', subscription.customer as string)

        const { data: user } = await supabase
          .from('users')
          .select('id, full_name, email')
          .eq('stripe_customer_id', subscription.customer as string)
          .single()

        if (user) {
          await supabase.from('subscription_events').insert({
            user_id: user.id,
            event_type: event.type,
            stripe_event_id: event.id,
            metadata: { status, plan },
          })

          // Send subscription confirmation email on creation
          if (event.type === 'customer.subscription.created' && status === 'active') {
            const html = await render(SubscriptionEmail({ name: user.full_name, plan }))
            await sendEmail({
              to: user.email,
              subject: 'Your ImpactGolf subscription is active!',
              html,
            })
          }
        }
        break
      }

      case 'checkout.session.completed': {
        const checkoutSession = event.data.object as Stripe.Checkout.Session

        if (checkoutSession.mode === 'subscription' && checkoutSession.client_reference_id) {
          await supabase
            .from('users')
            .update({
              stripe_customer_id: checkoutSession.customer as string,
              stripe_subscription_id: checkoutSession.subscription as string,
            })
            .eq('id', checkoutSession.client_reference_id)
        }
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        const customerId = invoice.customer as string

        await supabase
          .from('users')
          .update({ subscription_status: 'lapsed' })
          .eq('stripe_customer_id', customerId)

        const { data: user } = await supabase
          .from('users')
          .select('id, full_name, email')
          .eq('stripe_customer_id', customerId)
          .single()

        if (user) {
          await supabase.from('subscription_events').insert({
            user_id: user.id,
            event_type: 'payment_failed',
            stripe_event_id: event.id,
            metadata: { invoice_id: invoice.id },
          })

          const html = await render(PaymentFailedEmail({ name: user.full_name }))
          await sendEmail({
            to: user.email,
            subject: 'Action Required: Your ImpactGolf payment failed',
            html,
          })
        }
        break
      }

      default:
        console.warn(`Unhandled event type: ${event.type}`)
    }
  } catch (err: unknown) {
    console.error('Error handling webhook', err)
    return new NextResponse('Webhook handler failed', { status: 500 })
  }

  return new NextResponse('OK', { status: 200 })
}
