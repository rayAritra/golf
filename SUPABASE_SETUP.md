# Supabase Setup

Use this project with real auth and mocked Stripe by completing these steps:

1. Open your Supabase project dashboard.
2. Go to SQL Editor.
3. Paste the contents of [supabase/setup.sql](/Users/imaritra/Desktop/golf/supabase/setup.sql) and run it.
4. Go to Authentication settings and turn off email confirmation for local testing.
5. Copy your real service role key into [/.env.local](/Users/imaritra/Desktop/golf/.env.local) for `SUPABASE_SERVICE_ROLE_KEY`.
6. Restart the Next.js dev server.

After this:

- auth users can be created normally
- the `users`, `charities`, `golf_scores`, `draws`, and related tables will exist
- default charities can be seeded by the app
- payment stays mocked as long as `STRIPE_MOCK_MODE=true`
