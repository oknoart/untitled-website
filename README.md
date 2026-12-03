# untitled-website

A starting point rebuilt from an archived single-page portfolio
(xtian.design, capture of 31 Mar 2018). The point of keeping it is the
**motion design**, not the content:

- the headline that splits in two and tears apart as you scroll
- body copy that rotates and slides on a slant as it enters
- a WebGL displacement filter on the hero image, driven by the scrollbar

Everything else — copy, colours, fonts, images, links, analytics — is
placeholder and meant to be replaced.

## Run it locally

The JS loads images with relative paths, so serve it over HTTP rather than
opening `index.html` directly:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000

## Structure

```
index.html                     markup, single page
dist/css/main.min.css          all styles, minified
dist/js/main.min.js            browserify bundle: PIXI, GSAP, ScrollMagic,
                               smooth-scrollbar, classie, imagesLoaded,
                               plus ~35 KB of site logic
dist/images/                   placeholder assets (see below)
dist/fonts/                    Exposure variable + notes
reference/wayback-sources.md   exact archive URLs used, for re-fetching
```

## What is placeholder

| File | State |
|---|---|
| `dist/images/clouds.jpg` | generated fractal noise — displacement map for the hero effect |
| `dist/images/xtian-miller.jpg` | generated gradient figure — the distorted hero image |
| `dist/images/favicon.ico`, `apple-touch-icon-152x152.png` | generated |
| `dist/fonts/ExposureVAR*.woff2` | Exposure variable, `EXPO` axis −100→+100. Used for the headline only. Trial builds — see its README. |
| `dist/fonts/README.md` | axis details and how the headline sizing is computed |

## Where the effects actually live

Everything is in `dist/js/main.min.js` (minified, no source maps). Search for
these strings to find each piece:

**Headline split** — `.headline__top` and `.headline__bottom` each clip the
same word (CSS: `height:56%`, `overflow-y:hidden`, bottom offset
`top:51.85%`). ScrollMagic tweens their `x` apart on the first headline as it
leaves. The returning `.intro--clone` copy is driven by
`dist/js/exposure-scroll.js` instead: rotation −20 → 0, the two halves
rejoin, and the type weight returns to medium, all from the clone's position
against the viewport centre.

**Headline exposure** — the variable axis `EXPO` is written to
`font-variation-settings` every frame from that same file: the first headline
goes 0 → −92 as it lifts away, the clone comes back at +92 and settles at 0.

**Text on a slant** — each `.para` gets its own ScrollMagic scene tweening
`rotation:-15 → 0` and `x:3% → -3%`, tied to a 200% scroll duration. Search
`.para`.

**Image distortion** — `PIXI.filters.DisplacementFilter` fed by
`clouds.jpg`, with `scale.x/scale.y` animated as the scroll position crosses
the hero. Search `DisplacementFilter`.

## Publishing to GitHub Pages

```sh
git remote add origin git@github.com:<you>/<repo>.git
git push -u origin main
```

Then repo **Settings → Pages → Source: Deploy from a branch → `main` / `/ (root)`**.
No build step. `.nojekyll` is included so nothing is filtered.

## Next step

The archived files were pulled with Wayback's raw (`id_`) endpoint, so the
toolbar, `wombat` shim and URL rewriting are already gone — zero
`web.archive.org` references remain. What is still the original author's and
needs stripping before this is public:

1. Google Analytics block in `<head>` (`UA-18975013-1`)
2. `@import url(//hello.myfonts.net/count/352ab7)` at the top of the CSS
3. `<title>`, description, keywords, OG/Twitter meta, all pointing at him
4. All body copy, the footer links, and every outbound `id="link-*"` anchor
5. De-branded class names if you want (`distort`, `xtian-miller.jpg`)
