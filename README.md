# Addonaut

<img width="120" height="120" alt="Addonaut icon" src="icon.svg"/>

**Make Minecraft addons**

**[Open Addonaut →](https://jarretmorton.github.io/Addonaut/)** It runs in your browser,
with your own free Gemini API key ([how to get one](#getting-a-free-gemini-api-key)).

Addonaut turns a plain-English idea into a real, installable Minecraft Bedrock
add-on. Describe what you want, and it checks the idea against what Bedrock can
actually do, draws you a 16×16 texture you can repaint by hand, lets you tune
the numbers, and exports a working `.mcaddon` file, all in the browser.

The honest part is the compatibility check. Bedrock add-ons can't do most of
what people imagine, so instead of quietly generating something broken,
Addonaut tells you up front which parts of your idea it can build and which it
is leaving out.

<p>
  <img width="200" alt="The first step: pick a block, an item, food, a tool or weapon, a creature, or Not sure yet" src="docs/screenshots/start.png"/>
  <img width="200" alt="Paint it: a green sword on the 16 by 16 grid, with the solid 3D shape below" src="docs/screenshots/paint.png"/>
  <img width="200" alt="Tune the behavior: suggested options to accept or decline, and sliders for durability, damage and more" src="docs/screenshots/tune.png"/>
  <img width="200" alt="Your library: a sword, a crystal block and a bread, each with its texture" src="docs/screenshots/library.png"/>
</p>

<sub>Sample add-ons.</sub>

## How it works

pick a kind (or let the AI choose) → describe it → compatibility check, with
anything unbuildable listed plainly → paint the texture → tune the behaviour →
save a real `.mcaddon`

Everything you make is kept in your **library** (the shelf button in the header) automatically, so
you can come back and keep working on it later.

**Back** (the phone's button or the browser's) goes to the page before. Going back
while the AI is working cancels that run. Settings, your add-ons and each add-on
have their own address, so a reload stays there.

Two AI calls per run: one plans the add-on (kind, name, identifier, properties,
suggested options), one designs the texture. If the texture call fails, you get
a placeholder pattern to paint over and the run continues — the paint step says
so, gives the reason, and offers a **Draw it again** button that re-asks for
just the texture, leaving the plan and your sliders alone.

## What it can build

| Kind | What you get | Knobs |
| --- | --- | --- |
| **Block** | A full solid cube, one texture on every side | mining time, blast resistance, light emission (0–15), friction |
| **Item** | A plain inventory item | stack size |
| **Food** | An edible item | hunger restored, saturation, time to eat, edible when full |
| **Tool** | A melee weapon/tool with durability, held as a solid 3D shape | durability, attack damage, enchantability, thickness, potion effect on hit (with strength and duration) |
| **Ranged** | A weapon that fires a projectile — held as a solid 3D shape, plus the ammo item it feeds on and the round that flies | damage, time between shots, how fast it flies, accuracy, bullet drop, durability, explodes on impact, thickness |
| **Mob** | A one-block cube creature wearing your texture on all six sides, passive or hostile, with a spawn egg | health, walk speed, size, hostile, attack damage |

A **ranged** weapon is three pieces, because that is how Bedrock chains them:
the weapon's shooter component names an ammo *item*, and the ammo's own
projectile component names the entity that leaves the barrel. Addonaut writes
all three. You paint the weapon; the ammo and the round in flight are drawn
from the same palette, so recolouring a swatch restyles the set.

There are no recipes in a data-only add-on, so the ammo can't be crafted — it
sits in the creative menu under Equipment, and the save step gives you the
`/give` line for survival. Turning on **explodes** swaps the round's
remove-on-hit for a detonation whose blast follows the damage slider, and block
damage respects `mobGriefing`, like a creeper.

Blocks can also be **animated**: add frames in the editor and Addonaut writes a
flipbook texture with your chosen ticks-per-frame. Bedrock only animates block
textures, so other kinds stay a single frame.

The AI also proposes four or five **options** per add-on ("make it glow", "make
it slippery"). Accept or decline each one and the sliders update to match.

## Weapons are solid

Bedrock draws a custom item from its icon by extruding the texture **one pixel**,
which is why a custom sword, held, is a sheet of paper seen edge-on. Tools and
ranged weapons don't do that any more: the silhouette you paint is extruded into
real geometry and shipped as an **attachable**, the resource-pack entry that
takes over how an item is drawn in a hand.

Every painted pixel becomes a box; boxes that share a colour and a depth are
merged into the largest rectangle that fits, so a typical weapon comes out at
twenty to sixty boxes rather than 256. Pixels on the edge of the silhouette are
extruded shallower than the ones inside it, which reads as a chamfer rather than
a slab cut from board. **How thick it is** — a slider in step 5, 1 to 8 pixels —
sets the depth, and the AI suggests one to suit (2 for a blade, 6 for a cannon).

The paint step shows the result: a **3D view beside the canvas**, turning by
itself, that you can drag to spin. It reads the canvas live, so a pixel you paint,
a colour you swap and the thickness slider all show up in the solid straight away.
It holds still if the system asks for reduced motion.

A ranged weapon's in-hand pose comes from the bow's own wield animation in the
vanilla resource pack. **A tool is held and swung like a vanilla sword.** The game
only adds the turn of the wrist to its own swords, so a custom one would slide
across the screen pointing straight up; the exported animation puts that turn
back, fitted to the vanilla swing. An empty texture
writes no attachable at all and keeps the flat icon — there is nothing to extrude.

**A tool is held by its handle.** The AI is asked to draw the handle in the
bottom-left corner, the way Minecraft draws its own swords, and the model is
turned and moved so that end sits in your hand. The 3D view marks the spot with
a skin-coloured block. If the handle is in a different corner of your picture,
pick that corner under **Where is the handle in your picture?** and save again.

Only tools and ranged weapons get this. Food and plain items aren't held up and
looked at, and blocks and mobs were already cubes.

## Melee weapons can carry a potion effect

A tool can give whatever it hits one potion effect — poison, slowness, wither,
levitation and so on. Say so in the description ("a venomous dagger") or pick it
under **Potion effect on whatever it hits** in step 5, then set its strength
(level 1–5) and how long it lasts (1–60 seconds; instant effects have no
duration). It lands on the target, never the wielder, and Minecraft's own
immunities still apply: poison does nothing to a zombie.

Bedrock's item JSON has no way to do this, so choosing an effect adds one small
fixed script to the behavior pack. It uses the stable script API, so there is no
experiment to turn on. A weapon with the effect set to **None** ships no script.

## The round is sized from the weapon

The round that leaves the barrel used to be a fixed 3-unit cube with no collision
box — and an entity without one gets Bedrock's default of a **full 1×1×1**, so a
round drawn three pixels across still hit walls, mobs and players like a flying
block.

Now the size comes off the weapon itself. The rightmost painted column of the
texture is the muzzle (the art prompt asks for a barrel pointing right), and how
much of that column is painted is the bore: a pea-shooter fires a pea, a cannon
fires something you can see coming, and an exploding round is two pixels fatter
because it is a shell. It is clamped to 3–8 pixels, so it is never smaller than
the old fixed round and **never more than half a block**. The collision box is
written to match, the way vanilla's own arrow declares 0.25.

The 3D view parks the round at the muzzle it was sized from, at the same scale,
so the two get compared rather than imagined.

## What it can't build

Hand-sculpted 3D models — a tool or ranged weapon is extruded from its own
texture, and blocks and mobs are cubes — crafting recipes, GUIs, structures,
dimensions, custom scripting, ore generation, armour, custom sounds, magazines or
reloading, or anything Java-only. The compatibility check names these
explicitly rather than pretending — if your idea is half buildable, you get the
buildable half plus a list of what was dropped.

## What lands in the `.mcaddon`

The file is a plain ZIP (stored, uncompressed) holding a behavior pack and a
resource pack that depend on each other, so a single import turns on both:

```
<id>_BP/manifest.json                  format_version 2, min_engine_version 1.20.60
<id>_BP/blocks|items|entities/<id>.json
<id>_BP/scripts/main.js                (tools with a potion effect only) applies it on hit
<id>_BP/items/<id>_ammo.json           (ranged only) the ammo the weapon looks for
<id>_BP/entities/<id>_shot.json        (ranged only) the round in flight
<id>_RP/manifest.json
<id>_RP/textures/…/<id>.png            16×16, or 16×(16·frames) when animated
<id>_RP/textures/…/<id>_ammo.png       (ranged only) generated from your palette
<id>_RP/textures/…/<id>_shot.png       (ranged only) generated from your palette
<id>_RP/textures/terrain_texture.json  (blocks) / item_texture.json (items)
<id>_RP/textures/flipbook_textures.json (animated blocks only)
<id>_RP/attachables/<id>.attachable.json   (tools and ranged) the 3D held weapon
<id>_RP/models/entity/<id>_held.geo.json   (tools and ranged) the extruded shape
<id>_RP/animations/<id>.animation.json     (tools and ranged) how it sits in a hand
<id>_RP/textures/entity/<id>.png           (tools and ranged) the same texture, off-atlas
<id>_RP/entity|models|render_controllers/… (mobs, and ranged rounds)
<id>_RP/texts/en_US.lang               display names
```

Everything is namespaced `custom:<identifier>`, and the identifier is
lower-cased and stripped to `[a-z0-9_]` so it's always a legal Bedrock ID.

## Installing what you made

1. **Save add-on** downloads `<identifier>.mcaddon`.
2. Open the file — Windows: double-click it; Android/iPad: tap it in Files.
   Minecraft imports both packs.
3. Turn the behavior pack **and** the resource pack on in your world settings.

If the download gets renamed to `.zip`, rename it back to `.mcaddon`.

**Why the ZIP is typed `application/octet-stream`.** An `.mcaddon` is a ZIP, but
labelling the blob `application/zip` made Chrome on Android enforce the matching
extension and save it as `.zip` — which Minecraft won't import. `octet-stream`
has no canonical extension for the browser to enforce, so the `.mcaddon` name
survives the download.

**On an iPhone or iPad Home Screen, saving opens the share sheet.** An app
opened from there has no downloads, so **Save add-on** offers Save to Files, or
Minecraft itself, instead.

## Your library

The shelf button (Library) in the header opens everything you've made. There is no "save"
step: the moment a compatibility check succeeds you have an entry, and every
edit after that — a painted pixel, a moved slider, an accepted option, an added
animation frame — updates it. Writes are debounced, so painting a texture is one
save at the end rather than one per pixel.

Each card shows the texture, the name and kind, when you last touched it, and
the description you originally typed. Tap one to open it: the full studio comes
back exactly as you left it, ready to repaint, re-tune and export again, with a
link back to the library. From there you can also:

- **Re-run the AI** — sends the saved description back to the model for a fresh
  plan and texture. The result is saved as a *new* add-on, so the one you
  already painted is never overwritten.
- **Delete it** — asks first, since it can't be undone.

Entries live in this browser's `IndexedDB`, on your device only. Nothing is
uploaded. The app also asks the browser to treat that storage as persistent,
which matters most in Safari, where script-writable storage can otherwise be
evicted after about a week without a visit. It is a request, not a guarantee.

If IndexedDB is unavailable — private mode, a blocked origin — the library shows
its empty state and the rest of the app carries on working. Nothing about making
an add-on depends on it.

## Add to your Home Screen

- **iPhone or iPad (Safari):** Share → **Add to Home Screen**
- **Android (Chrome or Edge):** ⋮ → **Add to Home screen**, or **Install app**

It needs an internet connection, even when installed. On an iPhone or iPad the installed app may
keep its own storage, so it may need its own key, and your library in Safari may
not be in it. A [Library backup](#data-and-backup) moves it across.

## Getting a free Gemini API key

1. Go to <https://aistudio.google.com/apikey> and sign in with Google.
2. Click **Create API key**.
3. Copy the key (it starts with `AIza` or `AQ.`) and paste it into Settings (the gear).

The free tier has daily quotas that reset at midnight Pacific, and is **not
available in the EEA, UK, or Switzerland**.

## Data and backup

**Bring your own key (BYOK).** The app runs entirely in your browser. You supply
your own free Gemini API key; it is stored only on your device and sent
straight to Google, never to any server of ours.

- Your key lives only in `localStorage` on your device and is sent **only** via
  the `x-goog-api-key` request header — never as a URL parameter, never logged.
- Only your typed description is sent to the model. Textures you paint, the
  properties you tune, and the `.mcaddon` are all built locally — the ZIP is
  assembled in the browser and never uploaded.
- Google is the only host the app talks to.
- Saved add-ons live in this browser's `IndexedDB`, on your device only. They
  are never uploaded, and deleting one from the library removes it for good.
- No accounts, no analytics, no server. The page is static files.
- A key in `localStorage` is readable by any script running on this page. That
  is the trade a serverless BYOK app makes, so prefer a free key you can revoke
  and rotate over one with billing attached.

**Settings → Library backup** saves every add-on to one file. **Restore from
backup** puts the library back exactly as it was in the file: it says what comes
back, what changes and what is deleted, asks, then does all of it or none. The
same file also moves your add-ons to another device. It never
holds your key. The block is [`backup.js`](backup.js), the same file as in
DinnerCart and RockID: change it in one repo, then copy it to the other two.

## Local development

A page, two shared scripts and the icons. No build step, no dependencies. Serve
the folder with any static file server:

```bash
# Python
python -m http.server 4173

# or Node
npx serve .
```

Then open <http://localhost:4173>.

Opening `index.html` straight from disk won't work, because it imports
`gemini.js` and `backup.js` as ES modules.

`npm test` runs a few small checks (Node 22 or later, nothing to install). They run
on GitHub on every push too, along with a check that the files shared with the
other Gemini apps are still identical.

## Configuration

`APP_VERSION`, at the top of the script in [`index.html`](index.html), is shown
in the header. Bump it on release, along with the matching `?v=` on the two
imports just above it, so an update never runs beside a cached old file.

The **gear** in the header opens Settings, which starts with Appearance (Light, Dark or System, kept per device; System until you pick), then the Gemini section, Library backup and, folded at the bottom, About (the version and the Minecraft disclaimer). The pickaxe (**Make**)
goes back to the start, and tapping the icon, name or version reloads the app,
which is how a new version arrives.

### Gemini: the key and the model

The Gemini client is [`gemini.js`](gemini.js), the same file as in DinnerCart
and RockID. Change it in one repo, then copy it to the other two.

- **One key for all three apps.** They share one site
  (`jarretmorton.github.io`), so they share the browser's storage, and the key
  is kept once, under `gemini.apiKey`. Paste it into any of them and the others
  find it in that browser. **Forget config** asks first, then forgets the key
  and the model in this app only (`<app>.geminiOff`); the others keep the key.
  Saving a key here, or opening a setup link, puts it back in use. Once every
  app has forgotten it, the key itself is deleted. A Home Screen app on an iPhone or iPad may keep its own storage, so it
  may need its own paste. A key saved by an older version (`af_key`) is copied
  across on first open.
- **The same Settings block in all three.** `mountSettings()` in the shared
  file builds the Gemini section, so the three apps have the same buttons in the
  same order with the same words: **Get key**, **Save key**, **Test key** on
  one row; **Copy link** and **Forget config** on the next; then **Advanced**
  with the model. The text calls the others "your other local web apps".
  Each app passes only its own class names, so it keeps its own look.
- **Flash-Lite by default** (`gemini-flash-lite-latest`). Google keeps that
  name pointed at its current stable Flash-Lite, which has the free tier's
  highest limits. Nothing switches models by itself. **Advanced** lists every
  model the key can reach (from Google's
  [ListModels](https://ai.google.dev/api/models), which costs nothing) and can
  pick another, kept as `addonaut.geminiModel`; some, such as Pro, have no free
  allowance at all. The old `af_model` setting is cleared.
- **Save key** checks the key against that list first, so a mistyped key is
  caught without spending a request. **Test key** checks it again and times one
  short request to the model.
- **Copy link** copies a link that sets Addonaut up on another device: the
  key, and the model if it isn't the default, ride in the part after `#`, which
  browsers never send to a server.
  Open it on the other device, or paste it into **Setup link** there and tap
  **Use link** (an installed app has no address bar). It asks before replacing
  a different key.
- **Errors** say what to do: the daily limit and when it resets (midnight
  Pacific), a model with no free allowance, a refused key, an answer that ran
  out of room. Google's own words are under **Details**. A per-minute limit or
  an overloaded server is waited out and retried.

Addonaut briefly offered Anthropic as a second provider. It doesn't any more, so
boot clears what that left behind: the old `af_provider` flag and a saved
Anthropic key, which must never be posted to Google's endpoint.

## Project structure

```
index.html            the app — markup, styles and script
gemini.js             Gemini client shared with DinnerCart and RockID: key, model, errors, Test
backup.js             Settings → Library backup, shared with DinnerCart and RockID
icon.svg              the app icon, and the resting mark in the header
favicon-32.png        tab icon for browsers that ignore SVG favicons
apple-touch-icon.png  180×180 iOS home-screen icon, full bleed
icon-android-*.png    192 and 512px Android icons, for the manifest
manifest.webmanifest  makes the app installable; its scope is this folder
scripts/android-icons.mjs  renders the Android icons from icon.svg
scripts/check-shared.mjs   compares gemini.js and backup.js with the other apps' copies
test/app.test.js      small checks: versions match, the script parses, files exist
```

Inside, the script is sectioned in the order it runs: state, ZIP writer,
pixels→PNG, add-on builder, AI calls and prompts, texture helpers, DOM helpers,
settings wiring, actions, prop labels, render, boot.

### The app icon

An astronaut helmet whose maroon faceplate reflects the block you just made,
drawn on the same 16×16 grid the texture editor paints on.

`icon.svg` is the master, and the two PNGs are **rasterised from it** —
regenerate them that way rather than redrawing, or the vector and the raster
quietly diverge. `apple-touch-icon.png` is drawn at 176px, a whole 11px per
cell, then padded to 180 on the same ground: 180 ÷ 16 lands on 11.25, and
uneven cells look wrong on pixel art. Keep both PNGs **full bleed with square
corners** — iOS applies its own mask, so pre-rounded corners get double-rounded
and transparent corners render black.

The Android icons are for the web app manifest, which is what lets Chrome
offer **Install**. Android masks a home-screen icon to a circle or squircle,
so they show the same mark scaled down on the full-bleed ground until its
furthest ink is at most 0.355 of the width from the centre, inside Android's
safe circle of 0.40. Regenerate them with
`node scripts/android-icons.mjs --grid 16` (needs Playwright); `--grid 16`
keeps every cell a whole number of pixels.

Two colours are load-bearing. The reflected block is green while the rest of the
mark is a red family, because red on that maroon is 1.91:1 and the block
dissolves into the faceplate at tab size, where grass green restores it to
3.63:1. The ink ring does the same job for the faceplate against the bone shell,
a 1.67:1 pairing on its own. Both are worth re-checking before changing any
colour in the mark.

The header shows `icon.svg` until a run has a texture of its own and then swaps
to the texture, so the header mark cannot drift from the favicon. That swap is
the only thing the icon does in the app — `fallbackFrame()` is unrelated, and
still exists to give you a pattern to paint over when the texture call fails.

## Deploy to GitHub Pages

No build step — just publish the folder. The icons must ship alongside
`index.html`; without them a GitHub Pages URL falls back to whatever icon the
browser has cached for the origin.

1. Push this folder to a GitHub repo.
2. Repo **Settings → Pages**.
3. Under **Build and deployment**, set **Source: Deploy from a branch**, pick
   your branch (e.g. `main`) and folder `/ (root)`, and save.
4. Your app is live at `https://<user>.github.io/<repo>/` a minute or two later.

## Non-goals

No accounts, no server, no remote database, no build tooling, no frameworks, no
offline use. (Saved add-ons live in a local, on-device library — see above.)
Addonaut generates the six things Bedrock makes easy and is honest about the
rest; it is not a full add-on IDE.

## Credits

Addonaut is not an official Minecraft product. Not approved by or associated
with Mojang or Microsoft. Minecraft is a trademark of Mojang Synergies AB.

## License

MIT. See [LICENSE](LICENSE).
