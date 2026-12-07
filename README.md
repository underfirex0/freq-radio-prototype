# FREQ — Independent Signal Network

A responsive, client-side prototype for a Moroccan electronic music broadcasting platform. The working brand name **FREQ** is a placeholder and can be changed in `src/App.tsx`, `index.html`, and `public/favicon.svg`.

## Product structure

| Area | Role | What it contains |
| --- | --- | --- |
| Overview | Live front door | Featured transmission, five Signals, recent archive, new releases |
| Signals | Channel discovery | Five editorial channels, genres, tone, live/now-playing state, channel details |
| Shows & schedule | Programming | Resident shows, guest mixes, time grid and Signal filters |
| The archive | Listen / watch back | Audio and video sessions with format and Signal filters |
| Premieres | New music | Featured premiere and recent independent releases |
| Artists | People and scene | Artist directory, city, role and Signal connections |

## Design direction

- **Editorial radio first:** a strong on-air state, a clear five-channel model, programming and archive are more important than generic streaming-app recommendations.
- **Restrained liquid glass:** translucent surfaces are used for the persistent player, controls, sidebar and overlays. Content cards retain solid contrast so the hierarchy stays readable.
- **Dark ink canvas + acid-lime signal colour:** warm off-white typography, muted metadata, and a single high-contrast lime accent. Each Signal has its own art and secondary colour.
- **Progressive disclosure:** visitors see the current transmission and five channel choices first; schedules, formats and deeper artist information are revealed in their own destinations.
- **Responsive by design:** desktop navigation becomes a compact bottom bar and drawer on mobile; the player remains persistent.

## Technology

- React 18 + TypeScript
- Vite 6 for fast local development and production builds
- Framer Motion for restrained page and modal transitions
- Lucide React for consistent iconography
- Hand-authored CSS design tokens and responsive layout (no component-theme dependency)

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

Create a production build:

```bash
npm run build
npm run preview
```

## Deploy to GitHub + Vercel

1. Extract the ZIP and open the project folder.
2. Create a new GitHub repository and push the project files (do not commit `node_modules/` or `dist/`).
3. In Vercel, choose **Add New → Project**, import the GitHub repository, and keep the detected Vite settings.
4. Build command: `npm run build` · Output directory: `dist`.
5. Deploy. `vercel.json` is included for SPA route fallback.

You can also deploy the folder directly with the Vercel CLI after running `npm install`.

## Prototype boundaries — before a public launch

This is a front-end prototype with sample content. It does not yet connect to a real streaming backend, CMS, database, authentication, artist submission inbox, analytics, or rights-management system.

- The persistent player uses `public/audio/demo-signal.wav`, an original synthesized placeholder loop generated for this prototype. Replace it with a licensed preview or a real stream URL. For true live radio, wire each Signal to an audio source (for example, an Icecast-compatible stream) and expose its metadata/status from a backend.
- Video session cards intentionally open a visual placeholder. Replace it with a hosted video, YouTube/Vimeo embed, or your own player.
- The submission form is a local interaction only. Connect it to a form provider or serverless endpoint before accepting real submissions.
- All shows, artists, release details, listener counts and dates are illustrative sample data stored in `src/data.ts`. Replace them with verified information.
- Channel names and genre groupings are creative starting points, not locked editorial decisions.

## Project map

```text
freq-radio-network/
├── public/
│   ├── audio/demo-signal.wav       # original demo loop
│   ├── images/                     # local Signal and artist artwork (SVG)
│   └── favicon.svg
├── src/
│   ├── App.tsx                     # app shell, screens, player, modals
│   ├── data.ts                     # editable prototype content
│   ├── main.tsx                    # React entry point
│   ├── styles.css                  # visual system and responsive styling
│   └── vite-env.d.ts
├── index.html
├── package.json
├── tsconfig*.json
├── vercel.json
└── vite.config.ts
```

## Suggested next product phase

1. Decide the permanent brand name and approve the five Signal identities.
2. Build a lightweight CMS for Signals, shows, episodes, artists and release submissions.
3. Connect a radio streaming service and live metadata endpoint.
4. Add video hosting / embeds and rights-cleared tracklists.
5. Add artist profiles, moderation, submission review and analytics.
