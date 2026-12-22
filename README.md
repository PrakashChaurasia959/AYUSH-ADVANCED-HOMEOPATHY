# Ayush Advanced Homeopathy

Responsive React and Vite website with animated botanical artwork, the supplied clinic photography, and a private image-management panel.

## Local development

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env.local` and set private values there.
3. Run `npm install`, then `npm run dev`.
4. Run `npm run build` to type-check and create the production build.

`npm run dev` serves the website UI only. To test `/api` endpoints and the admin panel locally, link the Vercel project, pull its Development environment with `vercel env pull .env.local`, then start `vercel dev`. The `.env.local` file is git-ignored; do not commit it.

Never commit `.env.local` or put admin credentials or storage tokens in frontend code. The admin mobile number and password are read only by the serverless login endpoint. The signed admin session is stored in an HttpOnly, SameSite cookie.

## Image administration and persistent storage

Visit `/admin` to sign in and manage the website's image slots. The panel only uploads, replaces, or restores images; it cannot edit site copy or settings. Image files and the override catalog are stored in Vercel Blob.

Create a Vercel Blob store, then configure these environment variables in the Vercel project settings for **Production**, **Preview**, and **Development** as appropriate:

- `ADMIN_PHONE`
- `ADMIN_PASSWORD`
- `ADMIN_SESSION_SECRET` (use a randomly generated secret with at least 32 characters)
- `BLOB_READ_WRITE_TOKEN` (the Blob store's read/write token)

Set the same variables in Vercel's Development environment before pulling `.env.local` for local serverless-function testing. Do not add their actual values to GitHub. Image management returns an explicit service-unavailable error until the Blob token is configured.

## Vercel deployment

Import the repository into Vercel. Vercel detects the Vite build; the included `vercel.json` routes `/admin` to the single-page app and sets security headers. Add the environment variables above, deploy, and verify `/`, `/admin`, and an authenticated image upload. The admin API and persistent image storage require Vercel's serverless runtime and Blob; `vite dev` alone serves only the frontend.
