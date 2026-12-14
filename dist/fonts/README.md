# Fonts

`work-headline.woff2` — test headline face: a subset/derivative of **Blackout
Two AM** by Tyler Finck, used for the headline. Licensed under the SIL Open
Font License 1.1; see `Blackout-LICENSE.txt`. Source:
<https://github.com/theleagueof/blackout>, commit
`4864cfc1749590e9f78549c6e57116fe98480c0f`, file `Blackout Two AM.ttf`.

Blackout is a Reserved Font Name under the OFL, so this modified subset does
**not** use it as its primary name. The shipped font is family “Work Headline”,
style “Regular”, PostScript name `WorkHeadline-Regular`; the original copyright
and the OFL notice are retained in the name table and in
`Blackout-LICENSE.txt`. The source is `Blackout Two AM.ttf` (28.5 KB, 1000 UPM,
no variation axes); the subset is only the four glyphs in `work`, with `kern`,
and is **~2.4 KB WOFF2**. Rebuild with:

```sh
curl -L -o Blackout-TwoAM.ttf "https://raw.githubusercontent.com/theleagueof/blackout/4864cfc1749590e9f78549c6e57116fe98480c0f/Blackout%20Two%20AM.ttf"
pyftsubset Blackout-TwoAM.ttf --text="work" --flavor=woff2 --layout-features="kern" --output-file=dist/fonts/work-headline.woff2
```

The shipped file then has its family/style/PostScript names rewritten to
“Work Headline” / “Regular” / `WorkHeadline-Regular` with `fontTools`.

Blackout Two AM is the reversed cut: a filled paper block with knockout
letters. It is static, so the headline weight does **not** change on scroll.
Applied to `.headline` only, via `dist/css/exposure.css`:

```css
font-family: "Work Headline", sans-serif;
```

`work` measures 2.779 em including the headline’s letter-spacing. The headline
is centered and sized to that width (`clientWidth / 2.779` in
`dist/js/app.js`); the legacy FitText compressor in `dist/js/main.min.js` is
`0.2779`. Update both whenever the word changes.

The split and rotation are driven by `dist/js/exposure-scroll.js` on a single
headline that sits in a fixed layer outside the scrolling content: the same
halves rise from below, join at the centre, then continue up and tear apart.
There is no second copy to swap to at the loop. The halves are clipped by
`overflow: hidden` wrappers in `dist/css/exposure.css`, not `clip-path`. Those
wrappers extend 0.3em outward on the open sides. The seam is at 50.15% / 49.85%
of the line box, calibrated for Blackout’s block-shaped glyph; the bottom copy
is offset by `0.4985em` rather than a percentage so WebKit and Blink agree on
the line-box height.

`ApfelGrotezk-Mittel.woff2` — Apfel Grotezk Mittel by Collletttivo, used for
body copy, header and footer. Licensed under the SIL Open Font License 1.1;
see `ApfelGrotezk-LICENSE.txt` and `ApfelGrotezk-AUTHORS.txt`.

`ApfelGrotezk-Regular.woff2` — the lighter Apfel Grotezk cut, used for the
long-form two-column block. Same license.

`untitled-moth.woff2` — a one-glyph variable icon font built from the five
hand-drawn SVG stages in `src/moth/`. The glyph is mapped to `M` so the header
falls back to a letter if the font fails. Single axis: `fold`, 0 → 100, default
0 (wings open; 100 is closed), with masters at 0, 25, 50, 75 and 100. The
shipped WOFF2 is ~1.1 KB. Rebuild it with:

```sh
python3 -m venv .venv
.venv/bin/pip install fonttools ufoLib2 fontmake brotli
.venv/bin/python src/moth/build.py
```

The build normalises Illustrator’s varying path serialisations (drops the
duplicate closing point, converts the one quadratic segment to cubic, reuses
the static body path for every master, reverses the body winding and writes
one axis-aligned designspace). Applied to `.moth` in `dist/css/exposure.css`
and driven by scroll in `dist/js/exposure-scroll.js`.
