# Status

The Next.js site includes a public menu page and a staff dashboard with authenticator MFA, menu editing, multiple images, opening hours and reservation management. Supabase setup and the SQL scripts in README.md are required. The menu uses public CDN-cached Supabase Storage images; staff writes require allowlisting and an MFA-verified session.

Before production, test the migration, anonymous/nonstaff/staff RLS access, MFA enrolment and recovery, uploads, booking concurrency, CDN and full browser flows with a real project. Configure authentication rate limits, CAPTCHA, backups and abuse protection. No production security audit or live database test has been performed.
