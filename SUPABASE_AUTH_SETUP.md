# Supabase Auth setup

The browser client uses the dedicated Supabase project for Screenshot to Scene. Configure these values in Lovable Secrets (never commit keys to Git):

- `VITE_SUPABASE_URL=https://rvnafdmnvkfuahtdhhui.supabase.co`
- `VITE_SUPABASE_PUBLISHABLE_KEY` = the project's publishable key from Supabase Settings → API Keys.

Do not expose a service-role or secret API key in browser code.

## Supabase Auth dashboard

In Authentication → URL Configuration:

- Set Site URL to the deployed Lovable app URL.
- Add the deployed app URL and its `/**` path as Redirect URLs.
- During local development, add `http://localhost:3000/**` if that is the local Vite/TanStack Start origin.

Keep email confirmations enabled for sign-up. Configure the confirmation email template to use the Supabase confirmation URL so the SDK can complete the PKCE callback.

The app supports email/password sign-up, email/password sign-in, persistent browser sessions, token refresh, sign-out, and password recovery. Password recovery redirects to `/reset-password`.

## Package installation

The app uses the pinned `@supabase/supabase-js` version declared in `package.json`. Run `bun install` in the Lovable project to regenerate `bun.lock` before deploying.
