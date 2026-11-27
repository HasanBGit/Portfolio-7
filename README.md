# Hassan's portfolio: the path

A scroll-driven 3D journey (Next.js static export, Tailwind, React Three Fiber). Phones, reduced motion and
browsers without WebGL get the same content as a plain list.

## Run

```bash
pnpm install
cp .env.example .env.local   # set NEXT_PUBLIC_CAL_LINK (and later NEXT_PUBLIC_STARS_API)
pnpm dev                     # or: pnpm build && pnpm start
```

## Edit the content

Everything on the path lives in `content/journey.json`. Add an entry and the 3D scene and the list both update.
Entries marked `"placeholder": true` show "number to add" until you give them a real number.

## Visitor stars

Each unique visitor is a star. Without `NEXT_PUBLIC_STARS_API` the page shows sample stars, clearly labelled.
To go live:

```bash
cd worker && pnpm install
npx wrangler login
npx wrangler d1 create portfolio-stars        # paste the printed database_id into wrangler.toml
pnpm db:init                                  # creates the table
pnpm deploy                                   # prints the Worker URL
```

Put that URL in `NEXT_PUBLIC_STARS_API`. The Worker stores a random id, a visit count and a timestamp. No IPs.

## Deploy

Pushing to `main` builds and publishes `out/` to GitHub Pages (`.github/workflows/deploy.yml`). In the repo settings,
set Pages source to "GitHub Actions" and add the two variables above.
