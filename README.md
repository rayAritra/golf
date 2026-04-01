# ImpactGolf - Golf Charity Subscription Platform

ImpactGolf is a modern, full-stack Next.js application that combines the love of golf with profound charitable impact. Subscribers pay a monthly fee, a portion of which goes directly to a charity of their choice. They log their Stableford scores in a rolling 5-score system. Each month an automated draw matches these scores against drawn numbers to distribute the platform's prize pool.

## Features
- **Rolling Score Logic:** Database triggers automatically maintain only the 5 most recent Stableford scores per user.
- **Draw Simulation Engine:** Algorithmic calculation distributing a 40/35/25 split prize pool.
- **Automated Rollovers:** Jackpot (5 matches) pool rolls over to the next month if unclaimed.
- **Winner Verification:** Integrated visual proofs uploaded directly to Supabase Storage before payout.
- **Dynamic Charting:** Real-time data visualization via Recharts for admin monitoring.
- **Emotion-Driven UI:** Dark-mode architecture featuring `#00C896` emerald highlights and Framer Motion micro-animations.

## Prerequisites
- Node.js 18+
- [Supabase CLI](https://supabase.com/docs/guides/cli) installed locally
- [Stripe CLI](https://stripe.com/docs/stripe-cli) installed locally
- A Resend API account

## Local Setup Instructions

1. **Clone & Install**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Duplicate `.env.example` to `.env.local` and fill in your keys.
   ```bash
   cp .env.example .env.local
   ```

3. **Database Migrations**
   Make sure you have a Supabase project linked, or run it locally:
   ```bash
   npx supabase login
   npx supabase link --project-ref your-project-id
   npx supabase db push
   ```
   *Note: This executes both the `001_initial_schema.sql` and `002_storage.sql` to lay the groundwork, triggers, RLS, and bucket policies.*

4. **Stripe Webhooks**
   In a separate terminal, forward Stripe events to your local API to test checkout completion:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
   *Copy the webhook signing secret it returns (`whsec_...`) into your `.env.local` under `STRIPE_WEBHOOK_SECRET`.*

5. **First Admin Account Setup**
   Sign up for a standard account on `localhost:3000/signup`. Then manually upgrade that account to Admin so you can access the `/admin` dashboard.
   ```sql
   -- Run this in your Supabase SQL Editor
   UPDATE auth.users 
   SET raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'::jsonb 
   WHERE email = 'your-email@example.com';
   ```

6. **Start the Development Server**
   ```bash
   npm run dev
   ```

## Testing Payments
When checking out via Stripe in development, use the official test card:
- **Card:** `4242 4242 4242 4242`
- **Expiry:** Any future date (e.g. `12 / 28`)
- **CVC:** Any 3 digits (e.g. `123`)
- **Zip:** Any valid zip (e.g. `10001`)

## Deployment (Vercel)
1. Push your repository to GitHub.
2. Link the repository to your Vercel account.
3. Import all environment variables locally defined in `.env.local` into your Vercel Project Settings.
4. Ensure your actual Stripe Webhook endpoint is generated in the Stripe Dashboard pointing to `https://yourdomain.com/api/webhooks/stripe` and the new live `whsec_...` is set in Vercel.
5. Deploy.

---

### End-to-End Checklist Status
- [x] Middleware & Layout setup
- [x] Authentication flows (Login/Signup via custom form with Stripe Redirect)
- [x] User Dashboard (Overview, Scores, Charities, Draws, Uploading Proof)
- [x] Admin Dashboard (Users, Charities CRUD, Draw Simulator config, Winners Verification, Analytics)
- [x] Public Homepage, How It Works, Charity profiles
- [x] Reusable internal `/components/ui` library
- [x] Final `.env.example` & this `README.md`
