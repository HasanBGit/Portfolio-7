# Hassan Barmandah, portfolio

The source of [hsnb.site](https://hsnb.site/): a personal portfolio with the work, the research papers and a full dated journey of 76 stops.

- **Hero and numbers.** Figures with their sources. Press a number to see where it comes from.
- **My work.** Products, research papers, experience and volunteering, newest first, with what is current on top.
- **The full path.** A 3D path on desktop and a plain list on phones, with a filter for each category. It stays closed until a visitor asks for it.
- **Booking.** A [Cal.com](https://cal.com) calendar for 30-minute meetings.
- **Visitor sky.** Every visitor is a star behind the page. The counter is a small Cloudflare Worker.

Built with Next.js 15 (static export), React 19, Tailwind CSS, React Three Fiber and TypeScript.

## Run it

```bash
pnpm install
cp .env.example .env.local   # set NEXT_PUBLIC_CAL_LINK, for example yourname/30min
pnpm dev
```

Build the static site into `out/`:

```bash
pnpm build
```

## Make it yours

The pages read from two files, so you can change the content without touching the code:

| File | What it holds |
| --- | --- |
| `content/journey.json` | The dated stops, the pivots and the four groups of headline numbers, each with its source. |
| `content/work.json` | Products, research papers, experience and volunteering. |

Logos live in `public/logos/`. Links, the person record for search engines and the page title are in `app/layout.tsx` and `app/page.tsx`.

## Visitor sky

Without `NEXT_PUBLIC_STARS_API` the page shows sample stars and says so. To count real visitors, deploy the Worker in `worker/`:

```bash
cd worker
pnpm install
npx wrangler login
npx wrangler d1 create portfolio-stars   # paste the printed database_id into wrangler.toml
pnpm db:init
pnpm deploy
```

Put the Worker's URL in `NEXT_PUBLIC_STARS_API`. The Worker stores a random id, a visit count, a time and the visitor's 2-letter country code (from Cloudflare). It does not store IP addresses or cities. The country code feeds the "Where visitors come from" map. If the database was created before the country column existed, add it once:

```bash
npx wrangler d1 execute portfolio-stars --remote --file=migrations/0001_country.sql
```

Visitors recorded before that have no country and are left out of the map until they visit again.

## Deploy

Pushing to `main` builds the site and publishes `out/` to GitHub Pages (`.github/workflows/deploy.yml`). In the repository settings, set the Pages source to GitHub Actions and add `NEXT_PUBLIC_CAL_LINK` (and later `NEXT_PUBLIC_STARS_API`) as variables.

## Licence and credits

The code is under the [MIT licence](LICENSE). The text, numbers, papers and photos describe one person's real work and are not licensed for reuse. Company, university and journal logos belong to their owners and are used here to show where the work happened.

Fixes and suggestions are welcome as issues or pull requests.
