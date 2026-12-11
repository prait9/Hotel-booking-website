# Tartu Hotels

Hotel booking website: Node.js (Express) API with a SQLite database and a
Vue 3 (Vite) frontend. The design is in Figma ("Hotelli veebiplatvorm").

## Requirements

- Node.js 22.13 or newer (Node 24 LTS recommended). The database uses
  Node's built-in `node:sqlite` module, so nothing else needs installing.

## Getting started

```bash
npm install     # installs root, server and client dependencies
npm run dev     # starts the API (port 3000) and the Vue app (port 5173)
```

Then open http://localhost:5173.

The database file `server/data/hotellid.db` is created on the first start.
To build it again from the SQL files:

```bash
npm run db:reset
```

## Structure

```
server/
  db/schema.sql        tables, index and triggers (from hotellibroneeringud.sql)
  db/lisaveerud.sql    extra column: Hotelli_toatüüp.Ööhind (price per night)
  db/seed.sql          the six Tartu hotels from the design
  src/index.js         Express app
  src/routes/hotels.js GET /api/hotels
client/
  src/views/LandingView.vue   landing page (Figma: Desktop / Landing)
  src/cinematic/              scroll-driven 3D hero (see below)
  src/assets/hero-depth.png   depth map for src/assets/hero.jpg
  src/components/             navbar, search bar, hotel card, footer, ...
  src/styles/tokens.css       colours, spacing and effects from the design
  public/images/hotels/       hotel photos (paths stored in Hotelli_pilt)
```

## Landing page motion

Scrolling the landing page flies the camera into the hero picture, between
the hotels, and then brings up the hotel list. The hero stays pinned while
this happens.

- `src/cinematic/heroShot.js` - timing and camera path (edit `SHOT` to tune).
- `src/cinematic/depthScene.js` - draws `hero.jpg` as a 3D relief with WebGL2,
  using `hero-depth.png` (white = near, black = far). No extra libraries.
- `src/cinematic/useCinematicHero.js` - links the scroll position to the above.

Fallbacks: with "reduce motion" switched on in the operating system the page
is a normal static page. Without WebGL2, or when the 3D picture draws too
slowly, the flat picture zooms instead. Add `?keep3d` to the address to keep
the 3D picture on a slow device.

If `hero.jpg` changes, `hero-depth.png` has to be redrawn to match it.

## API

| Method | Path          | Description |
| ------ | ------------- | ----------- |
| GET    | /api/health   | Health check |
| GET    | /api/hotels   | All hotels. Optional `checkIn`, `checkOut` (YYYY-MM-DD) and `guests`. `priceFrom` is the cheapest free room type that fits the guests, or `null` when there is none. |
