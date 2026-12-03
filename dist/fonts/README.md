# Fonts

`ExposureVAR.woff2` and `ExposureVAR-Italic.woff2` — variable builds of
Exposure (205TF, Federico Parra Barrios), converted from the supplied TTF.

Single axis: `EXPO`, −100 → +100, default 0. Applied to `.headline` only, via
`dist/css/exposure.css`.

```css
font-variation-settings: "EXPO" var(--expo);
```

On load, `.headline` sits at 0 (the medium weight). Exposure is then driven by
scroll in `dist/js/exposure-scroll.js`:

- the first headline runs 0 → −92 as it lifts out of the top of the viewport,
  hitting almost full weight just before it disappears;
- the clone enters from the bottom at +92 (near the lightest), and returns to
  0 as it reaches the middle of the viewport;
- the clone's rotation (−20° → 0°) and the split between its two halves are
  driven from the same frame loop, so the halves click back together with a
  ~5px overshoot just before the word is centred.

The axis does not change advance width — `fiend` is 2.421 em at every value —
so changing exposure only repaints glyphs and never reflows or clips the
layout.

The original `.otf` statics and `.ttf` variable files were removed; source
copies remain outside the repo.

`disrupt` measured 3.42 em wide at EXPO 0, `fiend` 2.42 em. The headline is
sized by FitText at `clientWidth / (10 * compressor)`; the compressor in
`dist/js/main.min.js` is `0.242`, which is the exact-fit value for `fiend`.
Change it whenever the headline word changes — set it to
`advanceOfWord / 10`.

Licence note: these builds report `Exposure Trial` in the name table. Trial
fonts are normally evaluation-only. Replace with licensed webfont builds
before this is anything but a private preview.
