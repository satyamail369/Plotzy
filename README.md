# Dhathriva property form + two-way enquiry messaging update

This update is based on the Dhathriva `components/property-form.tsx` and dashboard file retrieved from the project Library.

## Files in this package

- `components/property-form.tsx` — hides bedrooms, bathrooms, balconies and furnishing for Plot/Land and other non-residential categories. Adds a furnishing dropdown for residential listings.
- `app/dashboard/page.tsx` — adds the conversation panel to both seller-received and buyer-sent enquiry cards.
- `components/enquiry-chat.tsx` — loads and sends messages for an enquiry; refreshes every five seconds.
- `app/api/enquiry-messages/route.ts` — verifies the logged-in user is the buyer or seller, saves the message, and sends an email notification with Resend.
- `supabase/dhathriva-messaging-and-property-fields.sql` — adds the two residential fields and secure message table/RLS policies.

## 1. Copy files into your project

Copy the folders `components`, `app`, and `supabase` into the root of your Dhathriva Next.js project. Merge folders rather than replacing your entire `app` or `components` directory. Back up your existing dashboard and property form first.

## 2. Run the SQL migration

In Supabase Dashboard → SQL Editor, run `supabase/dhathriva-messaging-and-property-fields.sql`.

The migration assumes your existing enquiry table is `public.property_enquiries` and has `id`, `buyer_id`, `seller_id`, and a `properties` relationship as used by the existing dashboard.

The authenticated users' existing SELECT policies on `property_enquiries` must allow each buyer and seller to read their own enquiry row. The message RLS policies check participation through that table.

## 3. Environment variables

Keep these server-side values in `.env.local` and in Vercel Project → Settings → Environment Variables:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
RESEND_API_KEY=re_YOUR_RESEND_API_KEY
EMAIL_FROM=Dhathriva <notifications@your-verified-domain.com>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

For production, set `NEXT_PUBLIC_SITE_URL` to your deployed Dhathriva URL. Verify the sender domain in Resend. Never expose `SUPABASE_SERVICE_ROLE_KEY` with a `NEXT_PUBLIC_` prefix or import it into a client component.

The API saves the message even when email delivery is unavailable. The chat shows a warning if the notification was not sent.

## 4. Check project dependencies

The project already uses `@supabase/ssr` and `@supabase/supabase-js`. If missing:

```bash
npm install @supabase/ssr @supabase/supabase-js
```

No Resend SDK is required; the API calls Resend over HTTPS.

## 5. Test locally

```bash
npm run dev
```

Use two separate accounts: send an enquiry as the buyer, sign in as the seller and reply, then sign in as the buyer and reply again. Both accounts should see the same conversation. Check the `enquiry_messages` table in Supabase and delivery logs in Resend.

## Notes

- The form treats `category = agricultural` or property type `Residential Plot` / `Agricultural Land` as land, so room/furnishing fields are hidden and saved as NULL.
- Residential properties show Bedrooms, Bathrooms, Balconies, and Furnishing Status (Fully Furnished, Semi-Furnished, Unfurnished).
- Commercial listings do not show residential room/furnishing fields.
- Existing `seller_response` values remain visible for older enquiries; new ongoing communication is stored in `enquiry_messages`.
- The email link opens the relevant enquiry card in the dashboard. Email replies are not imported as chat messages; users reply after signing in to Dhathriva.
