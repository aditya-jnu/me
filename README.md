# me

A minimal personal site (about, projects, blog) built with Next.js, plus a local admin panel for editing content. The site is exported as static HTML and deployed to GitHub Pages.

## How it works

```
content/about.json      ← bio, tagline, links, interests
content/projects.json   ← projects (array order = display order)
content/posts.json      ← blog posts (HTML from the rich text editor)
public/uploads/         ← images uploaded from the admin
```

- **Public site**: `app/(site)/`. Server components read `content/*.json` at build time.
- **Admin panel + API**: `app/admin/**/*.dev.tsx` and `app/api/admin/**/route.dev.ts`.
  The `.dev.*` extension is only routed by `next dev` (see `next.config.ts`), so the
  admin and its write API never exist in the deployed site.
- **Publishing**: the admin **publish** button commits `content/` and `public/uploads/`
  and pushes. The GitHub Action in `.github/workflows/deploy.yml` builds and deploys.

## Editing content

```bash
npm install
npm run dev          # http://127.0.0.1:3000 (site) and /admin (admin panel)
```

- **about**: name, tagline, photo, rich-text bio, interests, links
- **projects**: add, edit, delete, reorder, star to feature on the home page
- **blog**: rich text editor (headings, lists, quotes, code, links, images), drafts, slugs, tags

Drafts appear in `npm run dev` (marked "draft") and are left out of the production build.

The dev server binds to `127.0.0.1` only, because the admin API writes files and runs git.

## First deploy

1. Create an empty GitHub repo named `me`, then:
   ```bash
   git remote add origin git@github.com:<you>/me.git
   git add -A && git commit -m "Initial site"
   git push -u origin main
   ```
2. On GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The site goes live at `https://<you>.github.io/me/`.

After that, editing in `/admin` and pressing **publish** is enough.

## Other commands

```bash
npm run build                    # static export to out/
BASE_PATH=/me npm run build      # build exactly as GitHub Pages will
npm run preview                  # serve out/ locally
npm run lint
```
