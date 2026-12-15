# Contact form setup

The portfolio sends contact form submissions to `/api/contact` through a
Cloudflare Pages Function. The recipient address and email provider key are
kept in server-side environment variables and are not included in the site.

## Configure Cloudflare Pages

1. Verify a sender domain in Resend and create an API key.
2. In the Cloudflare Pages project settings, add these variables for both
   Production and Preview:
   - `RESEND_API_KEY` — add as a secret.
   - `CONTACT_EMAIL` — the inbox that should receive messages.
   - `RESEND_FROM_EMAIL` — a sender address on the domain verified in Resend.
3. Add a Cloudflare rate-limiting rule for `POST /api/contact` (for example,
   five requests per IP every ten minutes).

## Local development

Create a `.dev.vars` file in the repository root with the same three variable
names. It is ignored by Git; do not commit real credentials. Run the Pages
project with Wrangler, using `public` as the build output directory.

The function must remain in the repository-root `functions` directory; it is
not copied into `public` by the static build script. Firebase Hosting does not
run Cloudflare Pages Functions.
