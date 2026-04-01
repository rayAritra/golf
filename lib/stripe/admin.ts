import Stripe from 'stripe'
import { getStripeSecretKey } from './config'

let stripeInstance: Stripe | null = null

export function getStripeAdmin() {
  if (stripeInstance) return stripeInstance

  const secretKey = getStripeSecretKey()

  if (!secretKey) {
    throw new Error('Stripe is not configured. Enable STRIPE_MOCK_MODE=true for local development or add a real STRIPE_SECRET_KEY.')
  }

  stripeInstance = new Stripe(secretKey, {
    apiVersion: '2026-03-25.dahlia',
    appInfo: {
      name: 'Golf Charity Subscription',
      version: '0.1.0',
    },
  })

  return stripeInstance
}
