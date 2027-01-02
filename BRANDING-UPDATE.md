# Dhathriva branding update

The project branding has been changed from Plotzy / Estorix to **Dhathriva**.

- Brand name: Dhathriva
- Tagline: Where Dreams Find Land
- Logo asset: `public/images/dhathriva-logo.png`
- Navbar and footer now display the logo.
- Homepage and site metadata, page copy, legal-page references, email copy, and project documentation use Dhathriva.
- The package name is now `dhathriva-marketplace`.

## Deploy checklist

1. Replace the existing project source with this project version and install dependencies (`npm install`).
2. Run `npm run build` locally before deployment.
3. Deploy to Vercel.
4. If using `dhathriva.in`, configure the domain in Vercel and update `NEXT_PUBLIC_SITE_URL`, Supabase Auth Site URL / redirect URLs, and Google OAuth authorized redirect settings to the new domain.
5. Update any email sender display names and external social/business profiles to Dhathriva.
6. Existing Supabase tables, authentication users, storage buckets, and database data are unchanged. No database migration is required for this visual rebrand.

The source ZIP does not include `node_modules` or environment secrets.
