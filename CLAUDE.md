# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
npm run dev      # Start Vite dev server (includes local API middleware plugins)
npm run build    # Production build to /dist
npm run preview  # Preview production build locally
```

No test framework or linter is configured.

## Tech Stack

- **Frontend**: React 18, React Router v6, Tailwind CSS 3.4, GSAP (animations)
- **Build**: Vite 5.1
- **Deployment**: Vercel (serverless functions + static hosting + daily cron)
- **Storage**: Vercel Blob Storage (creatures, PCs, POIs, travel path), localStorage (caching, auth token)
- **Auth**: bcryptjs + JWT (jose)
- **Music**: Spotify Web API (OAuth2 PKCE) for combat playlists
- **Maps**: Leaflet + react-leaflet
- **Drag & Drop**: @dnd-kit/core, @dnd-kit/sortable
- **External API**: Notion API (via proxy) for the Mythranos campaign workspace

## Architecture

### Routes (`src/App.jsx`)

All routes sit behind an AuthGate that shows `LoginPage` when not authenticated.

- `/` - CombatTracker
- `/map` - MapPage
- `/generators` - GeneratorsPage (shown as "Toolbox": name/loot/shop/trap generators, magic item search)
- `/spotify-callback` - Spotify OAuth token exchange

**Players' page**: `/journey` is a separate Vite entry (`journey.html`, `src/journey/`) with no sign-in, shared with the players. It holds only a start button and `Journey3D` in listener mode (`ListenerControls`). Being its own entry keeps the DM's pages, data and Leaflet out of its bundle, so never import those from `src/journey/` or from anything it uses. It may only call `GET /api/travel-path`.

### Project Structure

- `src/pages/` - Route-level components: CombatTracker, MapPage, GeneratorsPage, LoginPage, SpotifyCallback
- `src/components/` - Shared UI: Navigation, SpellDrawer, DiceRollToast, NotificationToast
- `src/components/combat/` - Combat UI: CombatantRow, LeftPanel, StatblockPanel, StatblockEditor, DeathSaveTracker, ConcentrationPrompt, ConditionExpiryPrompt, modals (Ability, Damage, Initiative)
- `src/components/map/` - Map UI: POIMarker, POIEditor, TravelPath, TravelPathEditor, JourneyPlayback (flat), Journey3D (tilted, full screen, with the portraits from `src/data/loginStops.js` via JourneyPortraits, and a narrator's voice via `narrator.js`: recordings per stop in `src/data/narration.js`, compressed into `public/narration/` by `scripts/build-narration.ps1`; and music, background sounds and effects via `soundscape.js` (Web Audio, since iPhones ignore the volume of audio elements): chosen per stop in `src/data/soundscape.js`, files in `public/sounds/`), JourneyControls, MeasurementOverlay, ScaleBar
- `src/components/generators/` - GeneratorModal, SessionLinker (links generated content to a Notion session page)
- `src/components/toolbox/` - ItemSearch (magic items from Notion)
- `src/components/login/` - MapFlight (animated map background on the login screen, plus the zoom-in played after signing in; stop names and character portraits are chosen in `src/data/loginStops.js` because the page is public; portraits are inked from `assets/portraits/` by `scripts/build-portraits.mjs`)
- `src/components/tilted/` - Shared tilted-map pieces used by MapFlight and Journey3D: route geometry and projection, canvas ink drawing, the tiled map plane, the InkPortrait card. Tiles in `public/maps/login/` come from `scripts/build-login-map.mjs`
- `src/hooks/` - useAuth, useCombatState, useLibrary (creatures + PCs), usePOIs, useTravelPath, useSessionLink, useItemSearch, useSpotify, useIsMobile
- `src/utils/` - combatUtils, diceUtils, notionUtils (browser Notion calls), notionCore (database IDs and pure parsing helpers shared with `api/`), nameGenerators (all generator logic and the `GENERATORS` registry)
- `src/data/` - Bundled seed data: creature library (`improved-initiative.json`), `pcs.json`, `pois.json`, `travel-path.json`, SRD spell names
- `api/` - Vercel serverless functions (see below)
- `vite-*-api.js` - Vite dev-server plugins that emulate the API locally

### Serverless API (`api/`)

- `login.js` - Checks credentials against `AUTH_USERNAME` / `AUTH_PASSWORD_HASH` (bcrypt) and returns a 7-day HS256 JWT
- `_lib/auth.js` - `verifyToken(req)` validates the `Authorization: Bearer <jwt>` header
- `_lib/notionCache.js` - Server-side Notion fetching and POI blob helpers used by sync and seed
- `creatures.js`, `pcs.js`, `pois.js`, `travel-path.js` - Blob-backed CRUD, all requiring a valid JWT, except reading `travel-path.js`, which the login screen and the players' page need. The others hold DM notes: keep their GET behind the JWT
- `notion.js` - Notion proxy (requires a valid JWT); client passes the Notion sub-path in the `X-Notion-Path` header
- `sync-notion.js` - Incremental sync of Notion Locations into the POI blob. Runs daily via the Vercel cron in `vercel.json`; accepts `CRON_SECRET` or `API_SECRET`
- `seed-notion.js` - Manual, repeatable backfill of POI Notion previews (call until `remaining === 0`)
- `health.js` - Health check

Shared helpers live in `api/_lib/` because Vercel deploys every other file under `api/` as its own function (the Hobby plan caps the count). Notion parsing logic lives once in `src/utils/notionCore.js`, which both the browser and `api/_lib/notionCache.js` import, so it must stay free of browser and Vite-only APIs (`import.meta.env`, `localStorage`).

### Key Patterns

**Combat state** uses `useReducer` in `useCombatState.js` for turn order, initiative, HP tracking, status conditions, concentration, death saves, ability usage, and NPC targets (`targetId`).

**d20 rolls** go through `rollD20(mode)` in `diceUtils.js`. The combat toolbar's Advantage/Normal/Disadvantage toggle is provided via `RollModeContext` (`useRollMode.js`) and applies to attack rolls and statblock ability checks/saves only. Concentration saves, condition-end saves, initiative and damage always roll normally.

**Targeted attacks**: an NPC's target is picked at the bottom of its statblock (desktop only; NPCs and custom combatants, never PCs). d20 attack clicks from that statblock are resolved in `useDamageResolution.js`: hit vs AC, damage adjusted per type by `damageUtils.js` (parses free-text immunities/resistances/vulnerabilities, including "nonmagical"/silvered/adamantine conditions), applied automatically with Undo, then concentration and the "target reached 0 HP" prompt. Manual damage from `DamageModal` goes through the same `dealDamage` step. Damage/temp HP inputs accept simple `+`/`-` formulas (`evalSimpleSum`).

**Dual-mode data APIs**: in dev, Vite plugins handle the API against local JSON files (`vite-library-api.js` for creatures, `vite-pois-api.js`, `vite-travel-path-api.js`). In production the matching `api/*.js` functions use Vercel Blob Storage with lazy migration (the first request seeds the blob from bundled data). Hooks cache to localStorage. There is no dev plugin for PCs. `useLibrary` also handles legacy migration from old localStorage edits, and allows same-name creatures from different sources.

**Notion integration**: `notionUtils.js` calls `/api/notion/<path>` in dev (Vite proxy injects `NOTION_API_KEY`) and `/api/notion` with `X-Notion-Path` in production.

**Auth**: `useAuth.jsx` posts to `/api/login`, stores the JWT in localStorage (`mythranos-auth-v1`) and checks expiry client-side. `login()` only stores the token; `LoginPage` calls `enter()` once its exit animation is done. In dev, `vite-auth-api.js` accepts any credentials and signs a token with a fixed dev secret.

**Spotify integration** triggers a combat playlist when "Roll Initiative" is clicked. Uses OAuth2 PKCE flow (`useSpotify.js`) with token storage in localStorage. Playlist URI configured via `VITE_SPOTIFY_PLAYLIST_URI`. Degrades gracefully if not connected.

### Styling

Tailwind with custom config: orange/gold `gold` palette, Cinzel (display), DM Sans (body), IBM Plex Mono (code) fonts. Dark neumorphic theme: the `neumorphic` class and `--neu-*` / `--neum-*` CSS variables in `src/index.css` provide the raised/inset shadows used across pages.

## Environment Variables

- `NOTION_API_KEY` - Notion integration token
- `AUTH_USERNAME`, `AUTH_PASSWORD_HASH` - Login credentials (bcrypt hash)
- `JWT_SECRET` - Signs and verifies auth tokens
- `API_SECRET` - Server-only secret for manual `/api/seed-notion` and `/api/sync-notion` calls
- `CRON_SECRET` - Sent by Vercel cron to `/api/sync-notion`
- `VITE_SPOTIFY_CLIENT_ID` - Spotify app client ID
- `VITE_SPOTIFY_PLAYLIST_URI` - Spotify playlist URI for combat music

## Git Workflow

- Main branch: `main`
- Remote: https://github.com/jonsod93/dnd-session-runner.git
- Always pull latest main before starting work in a new conversation
- Branch off main for all changes
- Merge directly to main when done, no PRs
- Push main after merging
