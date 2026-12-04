# Fonts

`untitled-font.woff2` — a variable display font. All identifying metadata
(designer, foundry, original family name, copyright, licence, URLs and build
IDs) has been removed from the file. The only name records left are
`untitled-font` / `Regular`, and the only axis is `AXIS`.

Single axis: `AXIS`, −100 → +100, default 0. Applied to `.headline` only, via
`dist/css/exposure.css`.

```css
font-variation-settings: "AXIS" var(--axis);
```

On load, `.headline` sits at 0 (the medium weight). The axis is then driven by
scroll in `dist/js/exposure-scroll.js`:

- the first headline runs 0 → −92 as it lifts out of the top of the viewport,
  hitting almost full weight just before it disappears;
- the clone enters from the bottom at +92 (near the lightest), and returns to
  0 as it reaches the middle of the viewport;
- the clone's rotation (−20° → 0°) and the split between its two halves are
  driven from the same frame loop, so the halves rejoin smoothly as the word
  is centred.

The axis does not change advance width — `fiend` is 2.421 em at every value —
so changing the axis only repaints glyphs and never reflows or clips the
layout.

`fiend` is 2.42 em. The headline is sized by FitText at
`clientWidth / (10 * compressor)`; the compressor in `dist/js/main.min.js` is
`0.242`, which is the exact-fit value for `fiend`. Change it whenever the
headline word changes — set it to `advanceOfWord / 10`.
