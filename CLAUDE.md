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
- **Ink scenes**: three.js, loaded only when a scene needs it
- **Drag & Drop**: @dnd-kit/core, @dnd-kit/sortable
- **External API**: Notion API (via proxy) for the Mythranos campaign workspace

## Architecture

### Routes (`src/App.jsx`)

All routes sit behind an AuthGate that shows `LoginPage` when not authenticated.

- `/` - CombatTracker
- `/map` - MapPage
- `/generators` - GeneratorsPage (shown as "Toolbox": name/loot/shop/trap generators, magic item search)
- `/spotify-callback` - Spotify OAuth token exchange

**Players' page**: `/journey` is a separate Vite entry (`journey.html`, `src/journey/`) with no sign-in, shared with the players. It holds only a start button, a list of the stops to begin at (`StopList`) and `Journey3D` in listener mode (`ListenerControls`). Being its own entry keeps the DM's pages, data and Leaflet out of its bundle, so never import those from `src/journey/` or from anything it uses. It may only call `GET /api/travel-path`.

### Project Structure

- `src/pages/` - Route-level components: CombatTracker, MapPage, GeneratorsPage, LoginPage, SpotifyCallback
- `src/components/` - Shared UI: Navigation, SpellDrawer, DiceRollToast, NotificationToast
- `src/components/combat/` - Combat UI: CombatantRow, LeftPanel, StatblockPanel, StatblockEditor, DeathSaveTracker, ConcentrationPrompt, ConditionExpiryPrompt, modals (Ability, Damage, Initiative)
- `src/components/map/` - Map UI: POIMarker, POIEditor, TravelPath, TravelPathEditor, JourneyPlayback (flat), Journey3D (tilted, full screen, with the portraits from `src/data/loginStops.js` via JourneyPortraits, and a narrator's voice via `narrator.js`: recordings per stop in `src/data/narration.js`, compressed into `public/narration/` by `scripts/build-narration.ps1`; and music, background sounds and effects via `soundscape.js` (Web Audio, since iPhones ignore the volume of audio elements): chosen per stop in `src/data/soundscape.js`, files in `public/sounds/`; `moments` there are the few effects tied to «words he says», also heard on phones, and a loop can stop `until` such words; `StoryBar` shows how far he has got in this stop, to rewind; and shadow plays acted out on the map while he speaks, in `scenes/`), JourneyControls, MeasurementOverlay, ScaleBar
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

**Drawings shared by the map and the ink scenes** (`src/components/map/scenes/`): `figures.js` and `motion.js` the jointed silhouettes and their poses, `cast.js` the look of everybody (the ink scenes find them by name, `'deckhand'` is `DECKHAND`, so a search for the constant finds nothing: never remove one as unused without looking for its name in lower case), `props.js` and `places.js` everything else, `ash.js` ash over the map, `voyage.js` what carries them over the sea, and down the river from Tir'al'kar: the ship, and from Leviathan until just before the sharp turn to Shadara's Cove the city itself, drawn sharp on the map and not in ink, which would swallow its details (on land only a gold dot leads the line), and `inkWater.js` the WebGL pass that makes the map's ink look like ink in water. Everything is near-black on a page lit from behind; colour is only for fire and light, the revivify stones (white while they have their light, black once spent: `uLit` in `drawn.js`), blood, glowing eyes and Kestrell with her red moths. After dinner in Zah'raan, Odd has one hand (`ODD_LATER`, `later` in an ink scene; `mirrored` there keeps it the right hand when he looks left). The players see it: draw only what the narrator tells. Phones (`PHONE` in `Journey3D.jsx`) get no scenes, only sound, text and portraits.

**Ink scenes** (`src/components/map/ink/`): how every stop is told, over the whole screen, as ink dripped into water, as if Idris (the narrator) acts it out with ink puppets. There is no other version of a scene: a slow computer gets a lighter picture (four steps, `setLevel` in `stage.js`), and one that crashes or could not be loaded starts again by itself and joins him where he is (`openFilm`). Only a computer without WebGL 2 gets the text and portraits on the map, like phones. `index.js` is the only file to import from outside: it says which film belongs to which stop (by exact label, one for each visit; the last stop gets `finale.js` until its story is recorded) and when the portraits are shown, and loads the rest (three.js, `public/ink/figures.bin`) when the party is on its way there.

A scene follows his words, not seconds: `follows('05-saltmere', ({ beat }) => ...)` in `story.js` divides it into beats, and every moment is a few words he says, such as `'«tended by people»-0.6'` (`|` between two ways to say it). `timing.js` holds when he says them and is made by `node scripts/time-ink-scenes.mjs <folder with the texts as recorded>`: run it whenever a recording is replaced or a scene waits for new words. What he does not say is left out, and the script lists it, so check that list. `--guess` estimates from the text alone, for words not recorded yet: never commit that. Bramlow is older, written in seconds and stretched along by `retold`.

In a beat, `b` has the camera (`shot`, `pan`), drawings (`set`, with those in `scenes/`), people (`who`, `party`, `crowd`), light, mood and weather. `sets.js` has places used more than once, `puppets.js` how Idris conducts puppets with his left hand, which only lifts a little (no strings, no wisps; sparingly; his right one always hangs at his side, since it would hide behind his beard), `play.js` directs, `stage.js` draws the page, `fluid.js` is the water, `figure.js` moves the skeletons. Water and cloth have a memory, so after a jump they start afresh; the rest follows from the time alone.

People are shadow puppets (`cutout.js`): flat parts that bend along the joints of a skeleton nobody sees, with springs in coat tails, robes and long hair. Whoever stands still eases into the pose of the drawing. They never turn like a card: for a second there are two of them, one looking each way, and a brush of ink wipes out the one and paints the other from the head down, while cloth, hair and weapons swing round (`turning` in `figure.js`, `uTurn` in `cutout.js`). So a path needs `looks`, and groups turn one after the other (`late`). Somebody who should back away gets a turn straight after they start to walk. `unravel: [when, takes, towards, high]` lets somebody come apart into threads of ink from the head down (the blighted under the Archspire), or with `high` be drawn all the way in to that point (Thalessa, into the king's hand). The parts come from one of three places:
- **Drawn by hand** (Odd, Samuel, Chámel, Marigold, Varrox): the silhouettes the players or the DM supplied, in `assets/silhouettes/`, cut along polygons by `node scripts/build-ink-cutouts.mjs [name ...]` into `public/ink/cutouts/` and `cutouts.json`. To add somebody: a full-body silhouette, black on white (light outlines on black have to be filled in first), arms away from the body; polygons and joints in the script; a spec in `cast.js`. A weapon that is not in the drawing comes from `weaponSheet` in `tailor.js`.
- **The body of one of their race** (`bodies.js`, most of the cast): six people for each race, numbered from left to right in their picture: `h` humans, `e` elves, `d` dwarves, `t` tabaxi, `g` gnomes, `o` orcs, `u` hobgoblins, `n` goblins. `BODIES` and `SEVERAL` in `people.js` say who has whose body, somebody else's head or one from the tailor (`head: 'own'`), and how large they are; races follow Notion. `'h1'` or `'o5'` also works as a name in a scene, for a crowd. Those with a picture of their own go by name: `king` (the Hanged King), `akram`, `idris`, and the court of Mírgorûn (`blade`, `seraphine`, `amara`, `calai`, `blackthorn`, `eldrina`, `kestrell`, `fellcrest`, `quenlin`, `vaiel`, `matriarch`), and `aldric`, `brecca`, `merrick`, `solan`, `heir` (Diego), `flay`, `illithid`, `veradis`, `aeron`, `dryad`, `feral`, `linsa` (the old woman among the vines), `ash` (the street urchin), `lizardfolk`, `sorn` (the captain of the Desert Rose) and `edric` (who only ever lies down), `morines` (the hunter on the Desert Rose) and `cilanthe` (in a scene `lover`), `saretha` and her sandstriders (`goliath`, `hooded`, `veiled`, `panther`, `lizard`, `curls`; in a scene `sandstrider.0` to `.5`), the guards of each realm (`kihrm_guard`, `valhedria_guard`, `mirgorun_guard`, each with a number, and `_bare` instead of `_guard` without their stiff capes, for who sits, lies or stands close; `WATCH` in `people.js` says which peoples serve where, polygons in `scripts/ink-guards.mjs`; there are no tieflings in Mythranos, so never use the one on that sheet), `guide`, `satchel` and `scarf` (hobgoblin women in everyday clothes: the first shows the way to the dig in Khemrath, `researcher` in a scene, and the others follow the king in Shadara's Cove), `wit` (Quenlin without his violin; the queen on her throne is `queenSits` in `creatures.js`), and the Black Iron Pact (`anthracia`, `athenodorus`, `avalla`, `erasmus`, `cloak`, `qar`) and `rhazim`. Smiths (`smith.0`, `smith.1`) swing their hammers with `hammers`, diggers their pickaxes with `digs`. Whoever has their hands in their pockets or folded in the drawing borrows somebody else's arms to move (`LENT`). Not Aldric: his stay in his pockets whatever he does (`POCKETED`), so let him only stand and walk. Brecca's axes are parts of their own (`sword`, `second`): on his back until he is `armed`, then one in each hand. Erasmus sits in his drawing: he walks on Athenodorus's legs (`GOWNS`), and `erasmusSits` in `creatures.js` shows him as drawn. Cloak has a drawing for each: `cloak` stands, `cloakSits` crouches. Athenodorus's cape is cut around him, so let him stand still, or be `athenodorus_bare`, without it, where he falls. Children: `children.0` and `.1` are girls with Kestrell's body (only she is red), `.2` and `.3` two boys of their own (`lad`, `tyke`). `erics_son`, `little_odd` and `tilo`, a youth, have a drawing each (`three-boys`). The polygons are in `scripts/ink-people.mjs` and `scripts/ink-more-people.mjs`.
- **Made by the tailor** (`tailor.js`, whoever is left): draws the parts from their look in `scenes/cast.js` (hair, hats, beards, faces that are not human, clothes, weapons), and adds helmets, hoods, capes and weapons to the bodies above. `dressed.js` puts it together.

What is not built like a person is a puppet on a canvas, cut from its drawing into as few pieces as its joints call for: `creatures.js` (Cosmos, Scytha, the phoenix, chimera, devils, werewolf, Khraff, both Nonnas, `walkingHut`, her cabin on chicken legs (a foot that is down stays where it is), Soup, Rhazim turned, the spirit dragon, the sleeping troll, the two yuan-ti in the temple of Zengar, the talking skull of the First Beggar, the treant and the butterfly, Orumai, the three sand lizards, the Endeavor, and the throne, dead trees, village houses, ship, Leviathan, Zah'raan and Sundrel, Darkhaven, Khemrath with the Holdfasts, Tir'al'kar, Vel'zarath, and the mouth of a cave behind every `hollow`) and `traced.js` (the Glaive Beast, whose eye `b.eye` keeps lit and clear of ink, Zengar, Glint, Ygzereth). **Things** come from sheets with many drawings beside each other (`things.js`; the boxes around them are in `scripts/ink-things.mjs`): jungle and desert trees, treehouses, furniture, pillars, tea, letters, crystals, chickens, mushrooms, moths, the Weaver's mask, the jackals on Qar's skin, the Archspire, ruins, the artifacts from Aldric's basement, the vaults of the Hall of Voices, tents, rocks and cliffs, the Arena of Shifting Sands with its floating islands (`ring`), the tomb of Orumai, the Fanged Helm, the bottle in Darkhaven, the warehouse in Vel'zarath, six tapestries, the Black Iron Pact's map (`hairMap` turns the needle of its compass), the ten umbrials and Blaze (a figure of fire keeps its shape with `b.water({ rise: 0.1, cool: 7, hush: 1 })`), the Hall of Voices in its mountain (`voices`), Samuel's `key` and the lock it belongs in (`keyhole`), the diadem (`tiara`; on the queen it is part of a head of its own, `crowned`), two cats, eight cages (`cage.0` to `.7`), fifteen skulls (`skull.0` to `.14`) and as many amulets (`amulet`), six river boats (`boat`), 32 magical things for a table (`magic`), six shop signs (`sign`), the `moonrose`, five soldiers in glass (`glass.0` to `.4`, outside Zah'raan), `cauldron` and `rocker` (a rocking chair, which `rock` in `nonnasHut.js` rolls on its runners), nine manors (`manor`, `.0` is Aldric's in Uronas), 27 banners, flags and drapes (`banner`: in a scene `standards` hangs them on poles), flakes of ash (`flake`, which `ash` in `sets.js` lets fall), the tapestry with the party on it (`kneeling`), ropes (`rope.0` to `.3`, `noose` hangs one from as much of it as is needed), beds and more furniture (`bed.0` to `.3`, `writingdesk`, `wingchair` and others), blood and other liquids (`liquid.0` to `.16`, `drop`; on the sheet `blaze` in a red mood; `rings` and `ring` in `things.js` move the water, as in the spring of Bramlow: nothing falls into it, which lies in an opening in the ground: `pool` in `look`), the Nightmare in nine positions (`nightmare.0` stands, `.5` leaps, `.7` lies dead), and five ravens that `raven` in `beasts.js` beats its wings with. In `things.js`, `blossom` opens a blood blossom from a bud, seen from seven sides, `altar` is the one from the furniture without its bowl of fire (the First Beggar lies on it until he speaks), `vine` hangs one of four vines (in Khemrath they grow out of the condemned, who stand in cages at the top of the gardens: small ones after each other, never one scaled up, since leaves must stay far smaller than blossoms), `spear` is one of eight spears (the Hanged King always has three of number 3 hovering behind him: give him `spears(b, king)` from `sets.js` wherever he is there for real, not when somebody only tells or sings of him), and `steel` holds one of eight swords (in somebody's hand: `held: 'sword'`, `'rapier'`, `'scimitar'`, `'battered'`, `'kris'` or `'katana'`; a curved one is turned over in a fight, so that its point bends up). In a scene they are `place(b, 'teapot', x, high, how)`, and the shared places use them: `greens`, `palms`, `columns` (`kind`: plain, cracked, vines, palace), `chamber`, `shelves`, `tents`, `cliffs`, `ruins`, `stands` (tables: `kind`, `laid`), `umbrial`, `blaze`. Something large and black behind people swallows them: put it on the sheet `mid` with a lower `dark`. Everybody stands on the ground: the line of it is never lower than their feet, `level` in `play.js` puts people and sets without a `y` of their own on that same line however far back they are, and on a pier they get `y: PIER`, on a ship `y: DECK`. The rest is drawn by code in `art.js`, `beasts.js` and `skimmers.js` (Solan's caravan: platforms on slim hulls with silk sails, drawn by sand lizards, never camels or ships). Outlines are where the work goes: no bare rectangles, circles or straight-sided polygons. `handmade.js` lets the older flat drawings waver as if by hand; pass `hand: 0` for a drawing with details of its own.

The style: flat, dark shadows on open paper (never quite black: `uDeep` in `stage.js`; what stands behind people needs a lower `dark`, about 0.4, or they disappear into it), slow unbroken shots, colour only for fire, light and the red of blood and Kestrell. Shadows that touch melt into one, so nobody stands on or walks through anybody: `party` gives the four of them room, and everybody else is placed by hand (0.6 apart, 0.5 for Marigold). People stand completely still until it is their turn (or `breathes`, a number, for those who only stand there for long), and the camera rests between moves, so that the eye knows where to look. Kneeling and crouching take more room, and `party` allows for it. A pose asked for during the last steps of a walk waits until they have arrived. Cloth and hair keep their length and only swing so far (`seen` in `cutout.js`), and weapons and the violin fade in and out of a hand. The skeletons and movements are CC0 (Quaternius) and packed by `scripts/build-ink-figures.mjs`; the repository is public, so only add assets that may be passed on. `ink-trial.html?scene=saltmere` (dev server only) opens a scene on its own: `show(seconds)` in the console draws any moment. `?scene=lineup&who=samuel,queen,pirates.0` shows people side by side.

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
