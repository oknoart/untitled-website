# Fonts

Empty on purpose.

The original site used two commercial webfont families:

- **American Text Regular** — the headline face (served as `352AB7_0_0.*`)
- **Suisse Intl** — Book / Medium / SemiBold / Bold body faces, from Swiss Typefaces

Neither was copied into this repository. `dist/css/main.min.css` still
contains `@font-face` rules pointing at `dist/fonts/`, using these filenames:

```
352AB7_0_0.eot|woff2|woff|ttf                       (American Text Regular)
SuisseIntl-Medium-WebS.eot|woff2|woff|ttf
SuisseIntl-SemiBold-WebS.eot|woff2|woff|ttf
SuisseIntl-Book-WebS.eot|woff2|woff|ttf
SuisseIntl-Bold-WebS.eot|woff2|woff|ttf
```

Drop licensed substitutes in with those names and nothing else needs to
change. Alternatively, replace the three `@font-face` blocks and the
`font-family` declarations in the CSS with whatever you pick — the layout
only depends on `font-size`, `line-height` and `letter-spacing`, all of which
are already set in `rem`/`em`.

Headline sizing is driven by a `font-size` ladder in the `.container` media
queries, so a wider or narrower replacement face will scale without breaking
the split, which is measured in percentages of the line box.
