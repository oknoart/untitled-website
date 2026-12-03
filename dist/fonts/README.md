# Fonts

`ExposureVAR.woff2` and `ExposureVAR-Italic.woff2` — variable builds of
Exposure (205TF, Federico Parra Barrios), converted from the supplied TTF.

Single axis: `EXPO`, −100 → +100, default 0. Applied to `.headline` only, via
`dist/css/exposure.css`.

```css
font-variation-settings: "EXPO" var(--expo);
```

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
