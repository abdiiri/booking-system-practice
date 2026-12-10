# SkyDesk

Multi-tenant travel-agency platform: each company gets a branded site (`/c/<slug>`), a dashboard for bookings, fleet, staff, gallery and partners, and students get a Galileo-style GDS training terminal (`/training`).

## Setup
1. Create a Supabase project, then run `supabase/schema.sql`, `supabase/tickets.sql` and `supabase/platform_admin.sql` in **SQL Editor**, in that order.
2. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. `npm install && npm run dev`

Never put the `service_role` key in this project.

## Routes
`/` landing · `/auth` sign in / register company / student · `/dashboard` · `/c/:slug` public site · `/training` · `/admin` (platform owner only)
