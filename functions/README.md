# Cloudflare Worker and contact form setup

The portfolio serves its static files through a Cloudflare Worker with Static
Assets. The contact handler in `functions/api/contact.js` is compiled into
that Worker as part of the build. Its recipient address and email provider key
are kept in server-side environment variables and are not included in the site.

## Configure the Cloudflare Worker

1. Verify a sender domain in Resend and create an API key.
2. In the Cloudflare Worker settings, add these variables for Production and
   Preview:
   - `RESEND_API_KEY` — add as a secret.
   - `CONTACT_EMAIL` — the inbox that should receive messages.
   - `RESEND_FROM_EMAIL` — a sender address on the domain verified in Resend.
3. Add a Cloudflare rate-limiting rule for `POST /api/contact` (for example,
   five requests per IP every ten minutes).

## Build and local development

`npm run build` copies the static site to `public` and compiles the function
to `dist/worker/index.js`. The root `wrangler.jsonc` configures that Worker
and points its Static Assets directory at `public`.

For local development, create a `.dev.vars` file in the repository root with
the same three variable names. It is ignored by Git; do not commit real
credentials. Run `npm run build`, then `npx wrangler dev`.

Keep the Pages-style handlers in the repository-root `functions` directory.
Cloudflare Workers Builds should use `npm run build` as its build command.
