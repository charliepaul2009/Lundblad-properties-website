# Lundblad Properties — static site

Cloudflare Pages direct-upload, same pattern as vermilion-waves-site.
Deploy: upload `~/workspace/lundblad-properties-site.zip` (README excluded)
to a Pages project, then point lundbladproperties.com at it.

## Waitlist backend (optional but recommended)
Form POSTs /api/waitlist. Without bindings it falls back to mailto.
To enable storage + email in Pages project settings (Production):
- KV namespace binding: `WAITLIST`
- Service binding: `MAIL_WORKER` -> vermilion-booking-mail worker
- Secret/env: `MAIL_TOKEN` = same token the mail worker expects

## Cache-busting
index.html references styles.css/app.js with ?v=20261223a — bump on changes.

## Photos
Pulled Dec 23, 2026 from lundbladproperties.com Google Sites pages
(Parkland 10, 941 10, 939 5; remaining source images returned 403).
Family portraits from ~/workspace/lundblad-family/.
