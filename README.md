# [adtc.github.io](https://adtc.github.io)

Personal site for Arundas TC, a senior full-stack engineer in Cebu. The live page is a résumé, a short catalog of fixed-price work, and a chat that answers questions from that résumé.

## How it is built

The public site is a static [Astro](https://astro.build) build in TypeScript. Pages are Astro components, styles are one hand-written stylesheet, and there is no client-side framework. Content comes from structured data (`src/data/resume.json`, `src/data/offers.ts`) rather than a CMS. A script turns the source résumé Markdown into that JSON and refuses to write an email address or phone number into this public repo.

Anything that needs a server lives in `chat-api/`, a small Vercel project using the [AI SDK](https://ai-sdk.dev). The résumé page streams answers from Gemini through Vercel AI Gateway, authenticated with the deployment’s own identity, so no model API key sits in the repo or the browser. Replies are rendered as DOM nodes from a small Markdown subset, not inserted as HTML. Offer pages post a request form to a second function that emails the inbox through Resend after checking the body. A honeypot and a per-IP rate limit sit in front of both endpoints. The résumé text is compiled into the function at build time, so a résumé change ships with the next deploy.

Pushing to `master` builds the site with GitHub Actions and publishes it to GitHub Pages. The same push deploys `chat-api/`.

## What it is meant to show

The résumé is the record of the work. This repository is a small example of how that work is shipped:

- A static site kept fast and simple, with client script only where it improves the page (the chat, the request form, and “Read more” on long sections). Without JavaScript, and in print, the full résumé is still there.
- A typed content pipeline, including a guard so contact details never land in a public repo.
- A narrow serverless API: streaming model output, input checks, no stored form submissions, and secrets kept in the host rather than in git.
- Care for the unglamorous edges: print and PDF output, structured data for the profile page, a text résumé at `/llms.txt`, and a sitemap.

## Run it locally

Requires Node.js 22.12 or newer.

```sh
npm install
npm run dev
```

`npm run build` writes the static site to `dist/`. `npm run check` type-checks the Astro project. The chat and request form call the deployed API unless you point them at a local `chat-api` deployment.
