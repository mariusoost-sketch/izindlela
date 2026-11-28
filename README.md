# Izindlela

A strategic foresight portal for the Event Horizon method.

**Indlela ibuzwa kwabaphambili.** The way is asked from those who have walked it.

Izindlela is a pilot for trusted colleagues, collaborators and clients. It walks eight stages: Locate, Frame, Scan, Map & interpret, Explore, Envision, Design, Adapt & learn. Causal Layered Analysis (litany, systemic causes, worldview, myth and metaphor) runs through every stage. Agents sense. People judge. A probability is shown only where the causal structure is stable.

A fresh browser opens on **Start your own project**. The form asks for a foresight question, and optionally a title, context, and country. It does not ask where the work sits on a scope-by-aim grid. The portal infers that placement from the words: a keyword reading when there is no key, and the model in Settings when a key is saved. The placement is stored with the project and passed into Suggest. A single line on Locate may say how the question was read. Older projects that already chose a scope and aim keep those values. The example project files remain in the repository and are not shown in the switcher or on the opening page.

The new project is blank and walks all eight stages: signals (STEEP and CLA), map nodes and links, scenarios and assumptions, workshop notes, design options, indicators, and claims. Several projects can sit in this browser. The World Bank series on Scan follows the project’s country. For South Africa, a failed live pull can fall back to the cache from 28 November 2026. Other countries are not shown that cache. The daily agent note appears only when the project’s country is the one the scheduled workflow is written for.

## Live demo

Public demo, static, no key and no backend:

https://cuspforesight.com/izindlela/

Source: https://github.com/mariusoost-sketch/izindlela

The user site `mariusoost-sketch.github.io` uses the custom domain `cuspforesight.com`, so the project is served at `https://cuspforesight.com/izindlela/`. Hash routes mean a screen is `https://cuspforesight.com/izindlela/#/project`.

The Pages build sets `VITE_BASE=/izindlela/`. The World Bank request runs in the browser for the country on the active project. For South Africa, if it cannot, the cached series from 28 November 2026 is shown. `.github/workflows/pages.yml` publishes `dist` on every push to `main`. In the repository settings, Pages source must be **GitHub Actions**.

## Daily sensing

`.github/workflows/sense.yml` runs every day at 05:00 UTC, and whenever someone starts it by hand. It pulls the World Bank, the UN SDG API, the IMF DataMapper, Our World in Data, and a news RSS feed. It writes dated JSON under `public/data` and `public/findings`. The site reads those files and shows them in Scan and in the agent panel, with the retrieval time, labelled as evidence.

The model step uses Gemini through `server/complete.mjs`, the same adapter as a pasted key. It reads the repository secret `GEMINI_API_KEY` and does not write it anywhere.

To add the secret:

1. Open the repository on GitHub.
2. Settings → Secrets and variables → Actions.
3. New repository secret.
4. Name: `GEMINI_API_KEY`.
5. Value: a key from [Google AI Studio](https://aistudio.google.com/apikey), on the Gemini free tier.
6. Save.

If the secret is missing, the job says so in `public/findings/latest.json` and still updates the public series. The default model is `gemini-flash-latest`. If that model is retired or busy, the job tries `gemini-3.8-flash`, then `gemini-3.5-flash`, then `gemini-3.1-flash-lite`. A 503 or 429 is retried with backoff. A 404 moves on at once. The model that answered is written on the findings. A repository variable `GEMINI_MODEL` overrides the first model. Do not put the key in a file, a commit, or a `VITE_` variable.

In Settings, **Run a sensing check in this browser** loads SmolLM2 360M with WebLLM, only after the click, and only in a browser with WebGPU. That path uses no key. Each stage also has **Suggest**. On GitHub Pages it calls Gemini (the default) or OpenRouter directly from the browser, using the key stored in this browser. Other providers still go through the server proxy used by Docker and `npm start`. A missing key, a rejected key, or an empty quota is said in plain language, and nothing is written into the project until you accept a suggestion. Suggestions are labelled AI-drafted evidence, not forecasts. WebLLM is the no-key fallback. The key is never logged or exported.

## What the series can support

On the map, a link with annual series on both ends shows a lagged correlation and a one-variable regression: lags of 0 to 3 years, the lag with the strongest absolute correlation, beta, its standard error, and the years in the sample. If there are fewer than 8 overlapping years, or the correlation is weaker than 0.25, the working assumption stays and is labelled as an assumption. The estimate is still shown when it was computed. No probability is attached to these associations. International Futures (IFs) is a next step. This pilot does not call it.

## Run it locally

Node 22 or newer.

```bash
npm install
npm run dev
```

Open http://127.0.0.1:4179. Start a project from the question on the first screen. No account and no model key are required.

```bash
npm test
npm run build
npm start
```

`npm start` serves the production build and the same-origin API (`/api/health`, `/api/complete`, `/api/workspace`) on port 4179.

## Demo mode

Demo mode is the default.

- Work is stored in this browser (`localStorage`). Projects, stars, comments, workshop notes, judgements and claims you add survive a refresh.
- No database connection is opened.
- No model key is shipped. The agent panel shows example records, labelled as such.
- Settings → **Run a sensing check** uses your key. Gemini and OpenRouter are called from the browser, so the check works on GitHub Pages. Other providers need the proxy. With no key, Suggest explains that and sends nothing.

A browser that only held the example project now opens on the new-project form. Your name and your key stay.

## Docker

Demo, no database:

```bash
docker build -t izindlela .
docker run --rm -p 4179:4179 izindlela
```

App plus Postgres 16, with `db/migrations/001_core.sql` applied on first start. The database password below is a local default. Change it before any shared or public host.

```bash
docker compose --profile full up --build
```

Then, in the app, Settings → Live services → **Save a copy**. The browser talks to `/api/workspace` on the same origin. `DATABASE_URL` stays on the server. The model key is stripped before anything is written.

Do not expose `/api/workspace` or `/api/complete` to the public internet without your own access control. The demo owner id is not a credential.

## Portability

The screens talk to four adapters in `src/lib/adapters`. Swapping a host means replacing an adapter, not the method.

| Seam | Demo | Live options |
| --- | --- | --- |
| Auth | Name stored in the browser | Supabase magic link when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set at build time |
| Storage | `localStorage` | Same-origin Postgres (`DATABASE_URL` on the Node server) or Supabase PostgREST |
| Model | No call until you ask | Your key. Gemini and OpenRouter are called directly from the browser. Other providers use `POST /api/complete` or a Cloudflare Worker |
| Jobs | Named, not scheduled | The same ids can be attached to Cloudflare cron or `pg_cron` later |

The Postgres schema is plain SQL in `db/migrations/001_core.sql`. It uses no Supabase-only types. Row level security for Supabase is a separate file, `db/supabase/002_rls.sql`, and will not run on ordinary Postgres. A sovereign host should add its own roles and grants before the database is reachable.

Exports from Locate and from Settings:

- JSON of the active project, version 2 (`format: izindlela-project`). Model keys are omitted, including on import. Send the file to another browser and import it there.
- A version 1 export still loads onto the example template.
- CSV for signals, the claims ledger, and the systems map.

The database enforces the epistemic rule on claims: a confidence value is rejected unless `structure` is `stable`.

## Free deployment

Use Cloudflare Pages for the front end and the Supabase free tier for Postgres and auth. Do not use Vercel Hobby: its terms are non-commercial.

### Cloudflare Pages

1. Push this repository to a Git host Pages can read.
2. Create a Pages project. Build command: `npm run build`. Output directory: `dist`.
3. Leave the Supabase variables empty for a first demo deploy. The site runs in demo mode.
4. `public/_redirects` sends unknown paths to `index.html`, so the client router works.
5. Pages is static. It does not run `server/serve.mjs`. The sensing proxy and the Postgres adapter are absent until you add them below.

### Supabase free tier

1. Create a project and choose the **EU Frankfurt** region.
2. In the SQL editor, run `db/migrations/001_core.sql`.
3. Run `db/supabase/002_rls.sql`.
4. Optional: run `db/seed/example_claims.sql` if you want the example claims in the database as well as in the app. They are labelled example.
5. On the Pages project, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then redeploy. These are publishable. **Never** put the service role key in a `VITE_` variable or in the browser.
6. In the app, Settings → Live services can email a sign-in link and save a copy of the workspace.

The anon key is visible in the built JavaScript. Row level security is what protects rows. Workspace rows are readable only by their owner. The claims ledger is readable by anyone, which is the point of a public ledger.

### Bring your own key

1. Deploy the worker from this repo:

   ```bash
   npx wrangler deploy
   ```

   `wrangler.toml` points at `workers/llm-proxy.js`, which uses `server/complete.mjs`. The worker forwards a prompt to the provider the user chose. It does not store the key.

2. Set a Pages environment variable `VITE_LLM_PROXY_URL` to the worker origin, with no path and no trailing slash. Redeploy Pages so the value is baked into the client.
3. Optionally set the worker variable `ALLOWED_ORIGIN` to `https://app.cuspforesight.com` once that host exists.
4. In Settings, choose OpenAI, Anthropic, Gemini, OpenRouter, or an OpenAI-compatible base URL. Paste a key. **Run a sensing check.** The reply is labelled as evidence.

Keys live in `localStorage` until you forget them. They are not written to Postgres, Supabase, or the JSON export. A shared computer is a poor place to paste a production key. The proxy refuses non-HTTPS base URLs and blocks the cloud metadata address.

Docker and `npm run dev` already expose `/api/complete` on the same origin, so a worker is unnecessary there.

### GitHub Pages

The public demo is the project site https://mariusoost-sketch.github.io/izindlela/, from the repository `mariusoost-sketch/izindlela`.

1. Pages → Build and deployment → Source: **GitHub Actions**.
2. Push to `main`. The workflow builds with `VITE_BASE=/izindlela/` and deploys `dist`.
3. Open the site and start a project. Routes look like `/izindlela/#/project`.

Hash routing is what the demo uses, so a missing file never has to be rewritten by a server. `npm run build` also copies `index.html` to `dist/404.html` for hosts that use that fallback. A user site at a domain root can build with `VITE_BASE=/`. No Supabase variables and no model key belong in this workflow.

## From free to paid

The application code does not change.

- Supabase’s free project pauses after inactivity and has size and backup limits. Moving to the paid tier is a project setting, not a code change. Keep the same URL and anon key.
- Cloudflare Workers has a free request allowance. Past that, the paid Workers plan covers the sensing proxy. The front end can stay on Pages.
- A busier Postgres can move off Supabase to any host that can run `001_core.sql`. Point the Node server at it with `DATABASE_URL`, or keep using Supabase’s client if you stay on their API.

## Sovereign or government hosting

1. Build the Docker image above and run it on the client’s network.
2. Apply `db/migrations/001_core.sql` to their Postgres. Add the roles and grants their security team requires. Do not assume the demo password.
3. If their model gateway is OpenAI-compatible, users paste that base URL in Settings. The proxy allows an internal HTTPS host. It always blocks link-local metadata addresses.
4. Set `VITE_LLM_PROXY_URL` only when the proxy is on a different origin. Leave it unset when the Node server and the pages share an origin.
5. There is no telemetry in this build.
6. Before leaving an instance, export JSON and CSV from Settings.

Auth for a sovereign directory (OIDC, SAML) is the auth adapter’s next implementation. The interface is `src/lib/adapters/auth.ts`. This pilot implements the demo session and Supabase magic link.

## Custom domain

The intended host is `app.cuspforesight.com`. This repository does not configure DNS.

1. Deploy the Pages project and confirm the `*.pages.dev` URL.
2. In the Pages project, add the custom domain `app.cuspforesight.com`.
3. At the DNS host for `cuspforesight.com`, add the CNAME record Cloudflare shows you. Do not guess the target.
4. Wait until the certificate is active.
5. Set the worker’s `ALLOWED_ORIGIN` to `https://app.cuspforesight.com`.
6. Do this when the pilot is ready to be seen on that name. Until then, the Pages URL is enough.

## Tests

```bash
npm test
```

Unit tests cover the stress-test illustration, the rule that exports omit model keys, and the World Bank payload parser. Server tests cover the refusal to call a model without a key, and the block on the metadata address.

## Known gaps

- Scheduled agent jobs are named and not run. Nothing in this pilot wakes up on a clock.
- The agent panel’s four records are example findings, not live runs. A live reply appears only after a sensing check with your own key.
- The stress-test is a linear illustration with weights chosen for the conversation. It is not an empirical model.
- Supabase auth and row level security are implemented and not exercised against a live project in this build.
- The region selector records an intention. It does not route traffic. The default label is EU — Frankfurt.
- Stealth mode is a per-browser switch, not a server-side permission.
- The systems map can be driven from the node list. The canvas itself is not a full keyboard surface.
- A key in `localStorage` is visible to any script that runs on the page. Keep the dependency set small.
- The only live external feed is the World Bank indicators API. There is no RSS or arXiv pull yet.
- Demographic wording on the cohort is a directional probability (“very likely”), not a computed percentage, and no headcount is stored.
- World Bank figures are reproduced under the Bank’s terms for that data. Attribute the series when you cite it. Access to electricity is not a measure of grid reliability, and the modelled ILO unemployment rate is not the Statistics South Africa rate.

## Licence

MIT. See `LICENSE`.

© Marius Oosthuizen
