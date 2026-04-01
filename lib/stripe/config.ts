const PLACEHOLDER_PREFIXES = ['your_', 'dummy_']

function hasRealValue(value: string | undefined) {
  if (!value) return false

  const trimmed = value.trim()
  if (!trimmed) return false

  return !PLACEHOLDER_PREFIXES.some((prefix) => trimmed.startsWith(prefix))
}

export function isStripeMockMode() {
  return process.env.STRIPE_MOCK_MODE === 'true' || !hasRealValue(process.env.STRIPE_SECRET_KEY)
}

export function getStripePublishableKey() {
  return hasRealValue(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
    ? process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
    : null
}

export function getStripeSecretKey() {
  return hasRealValue(process.env.STRIPE_SECRET_KEY) ? process.env.STRIPE_SECRET_KEY! : null
}

export function getStripeWebhookSecret() {
  return hasRealValue(process.env.STRIPE_WEBHOOK_SECRET) ? process.env.STRIPE_WEBHOOK_SECRET! : null
}

export function getStripePriceId(plan: string) {
  if (plan === 'monthly') {
    return hasRealValue(process.env.STRIPE_MONTHLY_PRICE_ID) ? process.env.STRIPE_MONTHLY_PRICE_ID! : null
  }

  if (plan === 'yearly') {
    return hasRealValue(process.env.STRIPE_YEARLY_PRICE_ID) ? process.env.STRIPE_YEARLY_PRICE_ID! : null
  }

  return null
}

export function getAppUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
}

export function getMockStripeIds(userId: string) {
  const suffix = userId.replace(/-/g, '').slice(0, 12) || 'localdev'

  return {
    customerId: `mock_cus_${suffix}`,
    subscriptionId: `mock_sub_${suffix}`,
  }
}

export function getMockRenewalDate(plan: string) {
  const renewalDate = new Date()
  renewalDate.setDate(renewalDate.getDate() + (plan === 'yearly' ? 365 : 30))
  return renewalDate.toISOString()
}
