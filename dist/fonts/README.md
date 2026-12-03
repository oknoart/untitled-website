# Fonts

`ExposureVAR.woff2` and `ExposureVAR-Italic.woff2` — variable builds of
Exposure (205TF, Federico Parra Barrios), converted from the supplied TTF.

Single axis: `EXPO`, −100 → +100, default 0. Applied to `.headline` only, via
`dist/css/exposure.css`.

```css
font-variation-settings: "EXPO" var(--expo);
```

On load, `.headline` runs a one-off `exposure-sweep` keyframe: −100 → +100 →
0 over 2s, triggered by `body:not(.loading)` so it starts when the preloader
lifts rather than on first paint.

The axis does not change advance width — `fiend` is 2.421 em at every value —
so the sweep only repaints glyphs and never reflows or clips the layout.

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
