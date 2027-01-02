# Dhathriva Google sign-in update

## Files
- `app/auth-form.tsx`: updated form. Google sign-in is shown only in login mode. Existing email/password login, registration, required phone number, and duplicate-email message are retained.
- `app/auth/callback/route.ts`: OAuth callback route. It assumes your project already exports an async-compatible `createClient()` from `@/lib/supabase/server`, as in the standard Supabase SSR setup.

## Install
1. Back up your current `app/auth-form.tsx`.
2. Copy this package's `app/auth-form.tsx` into your project, replacing the existing file.
3. Create `app/auth/callback/route.ts` with the supplied file. If this route already exists, merge the code rather than overwriting it.
4. Confirm your login page imports `AuthForm` from the same path.

## Supabase and Google configuration
1. In Google Cloud Console, create an OAuth 2.0 Client ID of type Web application.
2. Add this Authorized redirect URI in Google Cloud:
   `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
3. In Supabase Dashboard -> Authentication -> Sign In / Providers -> Google, enable Google and enter the Google Client ID and Client Secret.
4. In Supabase Dashboard -> Authentication -> URL Configuration, add these Redirect URLs:
   `http://localhost:3000/auth/callback`
   `https://YOUR_PRODUCTION_DOMAIN/auth/callback`
5. Save settings and restart the local Next.js development server.

Do not put the Google Client Secret or Supabase service-role key in frontend code or any `NEXT_PUBLIC_` environment variable.

## Notes
- This code starts OAuth and handles the callback exchange. Google Cloud and Supabase provider configuration are still required.
- It does not automatically add a phone number to Google-created profiles. A Google user who has no phone number in their Dhathriva profile may need to add one later.
- Build/test against your actual project before deployment. The callback route assumes your existing Supabase server helper uses the standard `createClient()` API.
