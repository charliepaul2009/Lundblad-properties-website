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


## GitHub backup
Private backup of the Lundblad Properties website source, created Dec 26, 2026.
Live site: https://lundbladproperties.com — hosted on Cloudflare Pages.
Secrets (API keys, tokens, iCal URLs, guest PIN) live in Cloudflare
environment variables / secrets, not in this repo; any hardcoded values
found in source were redacted in this backup copy.
Note: image/photo assets are not included in this repo (the GitHub
connector push is text-only); originals remain in the local site folder
and the live Cloudflare deployment.
