# Dhathriva session timeout

The app now mounts `SessionTimeout` globally from `app/layout.tsx`.

## Policies

| Profile role | Inactivity timeout | Maximum session duration |
|---|---:|---:|
| `customer` (buyer) | 7 days | 30 days |
| `owner` / `agent` (seller) | 30 minutes | 7 days |
| `admin` | 15 minutes | 8 hours |
| Unknown profile role | 15 minutes | 8 hours |

A warning is shown two minutes before the applicable timeout. The user can choose
**Stay logged in** when the inactivity deadline is the limiting deadline, or log
out immediately. The activity timestamp is shared between tabs in the same
browser using local storage.

## Important security note

This is the client-side inactivity experience: it signs the current Supabase
browser session out when the timer expires. It does not replace server-side
authorization, Supabase JWT expiry, RLS, or server-side session policies. Keep
all protected pages and API routes checking the authenticated user, and keep
Supabase RLS enabled. For stricter server-enforced maximum session lifetimes,
also configure the available session/JWT lifetime controls in the Supabase
project's Authentication settings and test them with the deployed project.

No database migration or environment-variable change is required.
