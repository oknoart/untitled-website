# untitled-website

A starting point rebuilt from an archived single-page portfolio
(xtian.design, capture of 31 Mar 2018). The point of keeping it is the
**motion design**, not the content:

- the headline that splits in two and tears apart as you scroll
- body copy that rotates and slides on a slant as it enters

Copy, colours, fonts and imagery are placeholders meant to be replaced.

## Run it locally

The JS loads images with relative paths, so serve it over HTTP rather than
opening `index.html` directly:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000

## Structure

```
index.html                     markup, inline CSS, single page
dist/css/exposure.css          fonts, edge effect, tear prototype
dist/js/app.js                 lightweight scroll engine (default)
dist/js/main.min.js            legacy browserify bundle (append ?js=old)
dist/js/smooth-scrollbar.js    standalone scroll library for app.js
dist/images/                   placeholder assets (see below)
dist/fonts/                    untitled-font subset, Apfel, moth, notes
src/moth/                      five SVG stages and the build script for the moth font
reference/wayback-sources.md   exact archive URLs used, for re-fetching
```

## What is placeholder

| File | State |
|---|---|
| `dist/images/favicon.ico`, `apple-touch-icon-152x152.png` | generated |
| `dist/fonts/untitled-font.woff2` | untitled-font variable, `AXIS` −100→+100, subset to the headline word `fiend` (~12 KB). Metadata stripped — see its README. |
| `dist/fonts/README.md` | axis details and how the headline sizing is computed |

## Content blocks

Every scrolling block is one `.para` wrapper. The tilt, slide, edge blur and
page loop all attach to that wrapper, so never put `.para` on the columns,
figures or images inside a block — they would swing independently.

| Block | Class | Behaviour |
|---|---|---|
| Display text | `.para--display` | large single column |
| Long-form | `.para--longform` | two columns, stacked ≤700px |
| Image | `.para--media` | one image, max 720px |
| Image pair | `.para--gallery` | two squares, stacked ≤700px |

```html
<p class="para para--display">…</p>

<div class="para para--longform">
  <div class="longform__col">…</div>
  <div class="longform__col">…</div>
</div>

<div class="para para--media">
  <img src="…" srcset="…" sizes="…" width="1024" height="1024"
       alt="…" loading="lazy" decoding="async">
</div>

<div class="para para--gallery">
  <figure><img src="…" …></figure>
  <figure><img src="…" …></figure>
</div>
```

The headline is not a `.para`: it is the single fixed hero element and is
handled separately.

The gallery crops both images to square with `object-fit: cover`; a single
image keeps its own ratio. Export two widths per image (720/1024 for a single,
640/900 for a gallery image) and keep `width`/`height`, `loading="lazy"` and
`decoding="async"`. The `sizes` value should describe the rendered width:
`(max-width: 700px) 80vw, 720px` for a single image and
`(max-width: 700px) 80vw, 465px` for a gallery image.

## Where the effects actually live

Everything in the legacy engine is in `dist/js/main.min.js` (minified, no
source maps); the default engine is split across `dist/js/app.js` (scroll loop
and paragraph tilt) and `dist/js/exposure-scroll.js` (headline). Search for
these strings to find each piece:

**Headline split** — one `.headline` lives in a fixed layer outside the
scrolling content, so the same halves rise from below, join at the centre,
then continue up and tear apart; the two intros are empty 100vh spacers.
`.headline__top` and `.headline__bottom` each contain a full copy of the word,
clipped by `overflow: hidden` wrappers whose join edges tile the line box at
52.15% / 51.85% (a small overlap hides the join). The wrappers extend 0.3em
past the line box on the open sides so the heavier axis can overshoot the
advance width without being cut. `dist/js/exposure-scroll.js` drives the single
headline from the scroll position. The page loop clears scroll momentum and
wraps to the exact joined frame, so the same element carries through the loop
with no copy to swap. The custom scroll indicator is hidden. The glyph edges
also get a ramped ink-bleed displacement (an SVG `feTurbulence` +
`feDisplacementMap` filter) as the word moves toward the top or bottom; it is 0
at the centre and is applied before the hard seam clip, so the seam stays
straight. Append `?tear=off` to disable it. The halves are not
composited separately: `will-change` is disabled on them and the weight is
written to the shared `.headline`, so both halves repaint together.

**Headline exposure** — `dist/js/exposure-scroll.js` writes the variable axis
`AXIS` to `font-variation-settings` every frame from the headline's distance
to the viewport centre. The weight is +20 (lighter than medium) at centre,
eases to −100 (heaviest) as the word approaches the top or bottom edge, and
reaches −100 a little before the edge. At the loop seam the single headline is
at +20 on both sides, so the jump is invisible.

**Header moth** — the fixed header shows a single variable glyph, `M`, from
`dist/fonts/untitled-moth.woff2` (~1.1 KB). Its one axis, `fold`, runs 0 → 100:
0 is wings open, 100 is wings closed. `dist/js/exposure-scroll.js` drives the
axis from the scroll position as one flap per ~1.5 viewport heights, rounded to
an integer number of flaps per page loop so the seam stays continuous. Reduced
motion leaves it open. The glyph is `aria-hidden`, with “untitled-website” in a
visually hidden span so the heading keeps its name. If the font fails, the
browser falls back to the letter `M`. The five master stages and the build
script live in `src/moth/`.

**Text on a slant** — each `.para` tweens `rotation:-15 → 0` and `x:3% → -3%`
over a 200% scroll duration. The legacy build does it with ScrollMagic; the
new engine (`dist/js/app.js`, now the default) does the same calculation in one
frame loop. Append `?js=old` to load the legacy ScrollMagic bundle.

The long-form block (`.para--longform`) is a single `.para`, so its two columns
rotate and slide as one. On screens up to 700px it becomes one column of two
stacked paragraphs, and the tilt is capped to whatever keeps the whole rotated
block on screen (about 4.5° at 390px), because a tall two-paragraph block would
otherwise lose its top-left and bottom-right corners. Append `?longform=off` to
hide the long-form, image and gallery blocks and show the original placeholder
paragraphs instead. The image block (`.para--media`) and the image pair
(`.para--gallery`) are also `.para` wrappers, so they get the same tilt; on
mobile they start at a gentler 8° and straighten fully by the time they reach
the middle of the screen, so a large square never sits at a noticeable angle.
The gallery's angle is capped further by its height so its corners stay on
screen.

## Publishing to GitHub Pages

```sh
git remote add origin git@github.com:<you>/<repo>.git
git push -u origin main
```

Then repo **Settings → Pages → Source: Deploy from a branch → `main` / `/ (root)`**.
No build step. `.nojekyll` is included so nothing is filtered.

## Status

The archived files were pulled with Wayback's raw (`id_`) endpoint, so the
toolbar, `wombat` shim and URL rewriting are already gone. The page is now
branded `untitled-website`: analytics, social metadata, outbound links, the
hero image and its WebGL filter have been removed from the code.

## Later cleanup

- Once the long-form, image and gallery blocks are signed off, remove the
  rollback scaffolding: the `.para--swap` placeholder, the `.longform-off`
  hide rules and the inline `?longform=off` script.
- Retire `?js=old` and `dist/js/main.min.js` when the lightweight engine is
  trusted. That would also free `.para` to be renamed to something clearer such
  as `.block`, without breaking the legacy bundle.
- Replace the placeholder images and regenerate their responsive pairs.

