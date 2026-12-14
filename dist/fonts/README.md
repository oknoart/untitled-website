# Fonts

`gluten-headline.woff2` — Gluten by Etcetera Type Company (Tyler Finck),
used for the headline. Licensed under the SIL Open Font License 1.1; see
`Gluten-LICENSE.txt`, `Gluten-AUTHORS.txt` and `Gluten-CONTRIBUTORS.txt`.
Source: <https://github.com/Etcetera-Type-Co/Gluten>, commit
`c8525e6a8d31dde1795485cc66f622beed3e5e80`.

The upstream variable font is `Gluten[slnt,wght].ttf` (~350 KB) with axes
`wght` 100 → 900 and `slnt` −13 → 13. The headline only needs `wght`, so `slnt`
is pinned to 0 and the font is subset to the five glyphs in `fiend`, keeping
`kern` and `liga`. That produces a **~3.8 KB WOFF2** (vs ~12 KB for the old
font). The subset keeps the original copyright and licence name records. If
the headline word changes, rebuild with:

```sh
curl -L -o Gluten-VF.ttf "https://raw.githubusercontent.com/Etcetera-Type-Co/Gluten/c8525e6a8d31dde1795485cc66f622beed3e5e80/fonts/variable/Gluten%5Bslnt%2Cwght%5D.ttf"
fonttools varLib.instancer Gluten-VF.ttf slnt=0 -o Gluten-wght.ttf
pyftsubset Gluten-wght.ttf --text="fiend" --flavor=woff2 --layout-features="kern,liga" --output-file=dist/fonts/gluten-headline.woff2
```

(`fonttools` and `brotli` are required.) Applied to `.headline` only, via
`dist/css/exposure.css`:

```css
font-family: "Gluten", sans-serif;
font-variation-settings: "wght" 300;
```

On load, `.headline` sits at `wght` 300. The axis is then driven by scroll in
`dist/js/exposure-scroll.js` from the headline's distance to the viewport
centre:

- 300 at the centre;
- 900 (Black) as the word approaches the top or bottom edge, reached a little
  before the edge;
- at the loop seam the same headline is joined and at 300 on both sides of the
  jump, and scroll momentum is cleared so the loop cannot re-trigger.

Gluten’s `wght` axis changes the word’s advance width: `fiend` measures about
2.399 em at 300 and 2.987 em at 900 with the headline’s letter-spacing. The
headline is therefore centered and sized to fit the heaviest width
(`clientWidth / 2.987` in `dist/js/app.js`), so it starts at ~80% width at the
centre and swells to full width at the edges. The legacy FitText compressor in
`dist/js/main.min.js` is `0.2987`; update both whenever the word or weight range
changes.

The split and rotation are driven by `dist/js/exposure-scroll.js` on a single
headline that sits in a fixed layer outside the scrolling content: the same
halves rise from below, join at the centre, then continue up and tear apart.
There is no second copy to swap to at the loop. The halves are clipped by
`overflow: hidden` wrappers in `dist/css/exposure.css`, not `clip-path`. Those
wrappers extend 0.3em outward on the open sides so the heavier shapes can
overshoot the advance width without being cropped, and the weight is set on
their shared parent. The seam is at 42.15% / 41.85% of the line box, calibrated
for Gluten’s letterforms; the bottom copy is offset by `0.4185em` rather than a
percentage so WebKit and Blink agree on the line-box height.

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
