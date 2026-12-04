# Supabase Auth setup

The browser client uses the dedicated Supabase project for Screenshot to Scene. Configure these values in Lovable Secrets (never commit keys to Git):

- `VITE_SUPABASE_URL=https://rvnafdmnvkfuahtdhhui.supabase.co`
- `VITE_SUPABASE_PUBLISHABLE_KEY` = the project's publishable key from Supabase Settings → API Keys.

Do not expose a service-role or secret API key in browser code.

## Supabase Auth dashboard

In Authentication → URL Configuration, configure:

- **Site URL:** `https://innovamidia.lovable.app`
- **Redirect URL:** `https://innovamidia.lovable.app/**`
- **Local development (optional):** `http://localhost:3000/**` if that is the local app origin.

Keep email confirmations enabled for sign-up. Configure the confirmation email template to use the Supabase confirmation URL so the SDK can complete the PKCE callback.

The app sends signup confirmation to the current app origin and password recovery to `/reset-password`.

## Supported authentication

The app supports email/password sign-up, email/password sign-in, persistent browser sessions, automatic token refresh, sign-out, and password recovery.

## Package installation

The app uses the pinned `@supabase/supabase-js` version declared in `package.json`. Run `bun install` in the Lovable project to regenerate `bun.lock` before deploying.
