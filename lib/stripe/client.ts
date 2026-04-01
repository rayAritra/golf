import { loadStripe, Stripe } from '@stripe/stripe-js'
import { getStripePublishableKey, isStripeMockMode } from './config'

let stripePromise: Promise<Stripe | null> | undefined

export const getStripe = () => {
  if (isStripeMockMode()) {
    return Promise.resolve(null)
  }

  if (!stripePromise) {
    const publishableKey = getStripePublishableKey()
    stripePromise = publishableKey ? loadStripe(publishableKey) : Promise.resolve(null)
  }
  return stripePromise
}
