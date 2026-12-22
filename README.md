# Ayush Advanced Homeopathy

Responsive bilingual React and Vite website for AYUSH Advanced Homeopathy, with the supplied clinic photography, an animated botanical scene, a lazy-loaded 3D doctor character, and a private content studio.

## Local development

1. Install Node.js 24 (the Vercel runtime configured for this project).
2. Copy `.env.example` to `.env.local` and set private values there.
3. Run `npm install`, then `npm run dev`.
4. Run `npm run build` to type-check and create the production build.

`npm run dev` serves the website UI only. To test `/api` endpoints and the admin panel locally, link the Vercel project, pull its Development environment with `vercel env pull .env.local`, then start `vercel dev`. The `.env.local` file is git-ignored; do not commit it.

Never commit `.env.local` or put admin credentials or storage tokens in frontend code. The admin mobile number and password are read only by the serverless login endpoint. The signed admin session is stored in an HttpOnly, SameSite cookie.

## Image administration and persistent storage

Visit `/admin/login` (or `/admin`) to sign in to the protected content studio. The studio manages images, image categories, treatment cards, doctor details, clinic contact information, language defaults, and public image assignments. Image metadata and content are stored as versioned JSON in Vercel Blob; uploaded image files are stored in the same Blob store. The 13 supplied images remain available as restore points. New uploads support JPG, PNG, and WEBP up to 4 MB, matching the Vercel serverless request limit.

The public website defaults to Hindi and lets visitors switch instantly to English. The selected language is a browser preference only; CMS content remains in persistent cloud storage. WhatsApp consultation messages are composed from the saved public number and allow patients to review their name, preferred date, and optional phone number before choosing to send.

Connect a Vercel Blob store, then configure these environment variables in the Vercel project settings for **Production**, **Preview**, and **Development** as appropriate:

- `ADMIN_PHONE`
- `ADMIN_PASSWORD`
- `ADMIN_SESSION_SECRET` (use a randomly generated secret with at least 32 characters)
- `BLOB_READ_WRITE_TOKEN` (the Blob store's read/write token)

Set the same variables in Vercel's Development environment before pulling `.env.local` for local serverless-function testing. Do not add their actual values to GitHub. Persistent CMS edits and image management return an explicit service-unavailable error until the Blob token is configured. Admin credentials and session secrets are only read by serverless functions; never add them to frontend code.

## Vercel deployment

Import the repository into Vercel. Vercel detects the Vite build; the included `vercel.json` routes `/admin` and `/admin/login` to the single-page app and sets security headers. Add the environment variables above, deploy, and verify `/`, `/admin/login`, an authenticated content save, and an image upload. The admin API and persistent image storage require Vercel's serverless runtime and Blob; `vite dev` alone serves only the frontend.
