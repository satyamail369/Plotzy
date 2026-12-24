<<<<<<< HEAD
# Plotzy – Real Estate Marketplace

Plotzy is a Next.js 15 + TypeScript + Tailwind CSS + Supabase real-estate marketplace. This project archive contains the implemented foundation and Phase 2/3 workflows listed below. It does not include every future roadmap item (for example, live maps, interactive plot-layout drawing, Razorpay payments, paid subscriptions, or legal-document verification).

## Implemented features in this project

### Public marketplace
- Plotzy-branded responsive homepage and navigation.
- Recently approved property listings from Supabase.
- Search and filters by city, locality, listing type (buy/rent), category, property type, price range, area range and bedrooms.
- Property detail pages with photo gallery, location, amenities and property specifications.
- Popular city discovery links.
- Property comparison for up to four active listings.
- Property cost, home-loan EMI, rental-yield and appreciation calculators.

### Authentication and owner tools
- Supabase email/password registration and login.
- Protected account, seller and buyer pages.
- Submit a property with validation and up to eight photos (5 MB each).
- Edit or delete draft, pending and rejected listings.
- Owner's My Properties page with status and rejection reason.
- Saved properties / favourites.

### Buyer and seller engagement
- Buyer enquiries to listing owners.
- Seller response to enquiries.
- Buyer site-visit requests.
- Seller accept/reject/propose visit response workflow.
- Buyer/seller dashboard showing listings, saved properties, enquiries and visits.

### Administration
- Admin-only pending-property approval queue.
- Approve and publish or reject listings with a reason.
- Property review status is separate from legal title verification.

## Requirements
- Node.js 20.9+
- npm
- A Supabase project

## Run locally

1. Create a Supabase project at https://supabase.com.
2. In Supabase SQL Editor, run these scripts in order:
   - `supabase/schema.sql`
   - `supabase/phase2-migration.sql`
   - `supabase/phase3-migration.sql`
   - `supabase/grant-profiles-select.sql` only if required by your profile-read policies.
3. Copy `.env.example` to `.env.local` and enter your Supabase project URL and publishable/anon key:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Install packages and start the app:

```bash
npm install
npm run dev
```

5. Open http://localhost:3000.

## Important Supabase setup

- Enable Email/Password authentication.
- For local development, set the Supabase Auth Site URL to `http://localhost:3000`.
- Add your production Vercel URL to the Supabase Auth redirect URLs.
- Public browser code uses only the Supabase publishable/anon key. Never put a service-role or secret key in a `NEXT_PUBLIC_*` variable.
- Configure Row Level Security (RLS) and Storage policies using the SQL migrations before testing workflows.
- To make your own account an administrator, register first, then run the following SQL with your registered email:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'YOUR_EMAIL@example.com');
```

Sign out and sign back in, then open `/admin/properties`.

## Main routes

| Route | Purpose |
|---|---|
| `/` | Plotzy homepage |
| `/properties` | Search and browse active listings |
| `/properties/[id]` | Property details, save, enquiry and site visit |
| `/properties/[id]/edit` | Edit an eligible owner listing |
| `/login`, `/register` | Supabase authentication |
| `/account` | Account overview |
| `/sell` | Submit a property |
| `/my-properties` | Owner listing management |
| `/saved` | Saved properties |
| `/compare` | Compare up to four properties |
| `/dashboard` | Buyer/seller activity |
| `/admin/properties` | Admin approval queue |
| `/calculators` | Property calculators |
| `/logged-out` | Logout confirmation |

## Deploy to Vercel

1. Push the project to GitHub.
2. Import the correct repository into Vercel.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` under Project Settings → Environment Variables.
4. Deploy and add the deployed Vercel URL to Supabase Auth → URL Configuration.
5. Redeploy after changing environment variables.

## Not included in this archive

The README and source files in the supplied SmartProperty ZIP describe a Phase 1–3 product. Features from the earlier roadmap that are not implemented in this ZIP remain future work: live Google Maps/Mapbox integration, interactive plot-layout editor, Razorpay checkout/subscriptions, featured listing billing, document vault/verification workflow, and dedicated analytics/reporting.
=======
# Plotzy
Plotzy
>>>>>>> 8cb7346083b6843dd3e49272e84726ec640f64b4
