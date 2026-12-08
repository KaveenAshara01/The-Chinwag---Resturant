# The Chinwag website

Next.js React website with server-rendered, search-readable public content and a Supabase backend for reservations, admin authentication, opening hours, menus and menu image uploads. Node.js and npm are required.

## Run locally

1. Run `npm install`.
2. Copy `.env.example` to `.env.local`, then enter your Supabase project URL and public (anon/publishable) key. Never use a service-role or secret key in the browser.
3. Run `npm run dev` and open the address shown in the terminal. `/admin` is the admin dashboard.

## Set up the backend

1. Create a Supabase project. Disable public user signups in Supabase Auth before creating accounts or running the application. Every authenticated user in this project has admin access, so review and remove any accounts that should not be administrators.
2. For a new project, run `supabase/schema.sql`, `supabase/menu-images.sql`, `supabase/multiple-menu-images.sql`, `supabase/menu-image-cleanup.sql`, and `supabase/menu-management.sql` in that order in the SQL editor. These are initial setup scripts, not repeatable migrations. Do not run `require-staff-mfa.sql` for password-only access.
3. For an existing project that already ran the previous setup, first disable public signups and review all existing users, then run `supabase/password-only-admin.sql` in the SQL editor. This changes existing policies to grant admin access to every authenticated user and removes the MFA requirement. Then run `supabase/menu-image-cleanup.sql` once to enable image cleanup. Do not rerun the initial setup scripts.
4. Create each admin manually in Supabase Dashboard under Authentication > Users with an email and password, and confirm the email. Sign in at `/admin` with those credentials; no separate allowlist is needed. Do not create Auth users by inserting directly into database tables. Set accurate opening hours before accepting reservations. Days initially start closed. Run the manual reservation slots script described below before using the new booking flow. Add menu items and images. The dashboard stores uploaded images in the public `menu-images` bucket.
5. Check the production URL, address, opening hours, menu, logo and image rights. The current artwork is a logo interpretation and external photos are placeholders. Add a canonical URL, sitemap and verified business details when the domain is known.

Reservations do not assign specific tables. With the manual slot setup, the database serializes booking and slot-blocking requests per date and rechecks availability before inserting. The application does not send confirmations or notify staff; customers see a reference number and staff must monitor the dashboard. Staff cancellation does not notify customers. Deploy appropriate rate limiting and abuse protection before public use; test database policies and simultaneous bookings against a real Supabase project. The free tier has usage limits, may pause inactive projects and does not provide automatic backups. Do not rely on it for live reservations until its operational limits and backup plan are acceptable.

The old `index.html`, `style.css`, and `script.js` are the previous static prototype; the Next.js application lives in `app/` and `components/`.

## Security and storage

Menu images are public, CDN-cached Supabase Storage objects. Any authenticated user can upload or edit; public URLs are not private. The browser limits each item to six JPG, PNG or WebP files of 5 MB each, while bucket limits and database constraints enforce key bounds independently. Public signups must be disabled, strong passwords enabled, and Supabase Auth rate limits and CAPTCHA configured before launch. Store no secret/service-role key in the browser. A production security review, RLS tests, HTTPS, backup and recovery procedures, and abuse protection remain necessary before use. Existing free tier limits and inactivity pauses apply.

Menu image uploads are grouped under `menu-images/items/<item-folder>/`. Existing root-level images continue to work. When an image is removed or its menu item is deleted, a database trigger queues the old image and the signed-in dashboard deletes it through the Storage API. Failed cleanups are retried when an administrator opens or refreshes the dashboard; cleanup requires the dashboard to be online. Uploads interrupted before a menu item is saved may require manual cleanup in Storage.

Public menu data is fetched on each page request so saved changes appear after a reload. Menu images are resized for display by Next.js and cached; new uploads are also compressed in the browser when supported. Existing uploads remain unchanged. Image optimization requires a Next.js server or a hosting platform that supports the Next.js image optimizer.

To enable category management, homepage selection, and drag ordering on an existing project, run `supabase/menu-management.sql` once in the SQL editor. Existing menu items are retained and initially selected for the homepage; change that selection in the admin dashboard. Add and reorder categories in the dashboard, then drag items within each category or use the arrow buttons. Homepage dishes and the full menu use the same category and item order.

## Manual reservation slots

Run `supabase/reservation-slots.sql` once after `schema.sql` to enable one-hour slots and manual blocking. Opening hours determine the available slots; admins choose a date in the dashboard to see reservations and block or unblock times. Blocking does not cancel existing bookings. Reservations are accepted without a capacity limit until a slot is blocked. Customers see an on-screen confirmation and use their phone number on arrival. Admin email notifications are not yet implemented; the restaurant must monitor the dashboard. Public booking needs rate limiting and abuse protection before launch.
