# Fonts

`untitled-font.woff2` — a variable display font. All identifying metadata
(designer, foundry, original family name, copyright, licence, URLs and build
IDs) has been removed from the file. The only name records left are
`untitled-font` / `Regular`, and the only axis is `AXIS`.

The shipped file is subset to the five glyphs in `fiend` (the only text the
headline renders), which takes it from ~215 KB to ~12 KB while keeping the
`AXIS` axis and its −100→+100 range. If the headline word changes, regenerate
it from the full font with:

```sh
pyftsubset full.woff2 --text="newword" --flavor=woff2   --output-file=dist/fonts/untitled-font.woff2
```

Single axis: `AXIS`, −100 → +100, default 0. Applied to `.headline` only, via
`dist/css/exposure.css`.

```css
font-variation-settings: "AXIS" var(--axis);
```

On load, `.headline` sits at +20 (lighter than medium). The axis is then driven
by scroll in `dist/js/exposure-scroll.js` from the headline's distance to the
viewport centre:

- +20 at the centre;
- −100 (the heaviest) as the word approaches the top or bottom edge, reached a
  little before the edge;
- at the loop seam the same headline is joined and at +20 on both sides of the
  jump, and scroll momentum is cleared so the loop cannot re-trigger.

The split and rotation are driven by `dist/js/exposure-scroll.js` on a single
headline that sits in a fixed layer outside the scrolling content: the same
halves rise from below, join at the centre, then continue up and tear apart.
There is no second copy to swap to at the loop. The halves are clipped by
`overflow: hidden` wrappers in `dist/css/exposure.css`, not `clip-path`. Those
wrappers extend 0.3em outward on the open sides so the heavy axis can overshoot
the advance width without being cropped, and the weight is set on their shared
parent. The bottom copy is offset by `0.5185em` rather than a percentage so
WebKit and Blink agree on the line-box height.

The axis does not change advance width — `fiend` is 2.421 em at every value —
so changing the axis only repaints glyphs and never reflows or clips the
layout.

`fiend` is 2.42 em. The headline is sized by FitText at
`clientWidth / (10 * compressor)`; the compressor in `dist/js/main.min.js` is
`0.242`, which is the exact-fit value for `fiend`. Change it whenever the
headline word changes — set it to `advanceOfWord / 10`.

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
