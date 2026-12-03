# Sources

All files were fetched from the Internet Archive using the **`id_`** raw
modifier, which returns the archived bytes without the replay toolbar,
without the `wombat` compatibility shim, and without URL rewriting. That is
why none of the files contain `web.archive.org` references.

Page snapshot: **2018-03-31 04:30:14**
https://web.archive.org/web/20180331043014/https://xtian.design/

## Files used

| Local path | Archive URL |
|---|---|
| `index.html` | https://web.archive.org/web/20180331043014id_/https://xtian.design/ |
| `dist/css/main.min.css` | https://web.archive.org/web/20180331043014id_/https://xtian.design/dist/css/main.min.css |
| `dist/js/main.min.js` | https://web.archive.org/web/20180331043014id_/https://xtian.design/dist/js/main.min.js |

## Assets not copied

Images and fonts were located for reference but deliberately not included,
since they belong to the original author or their licensors. Their captures,
if ever needed for comparison:

```
http://xtian.design/dist/images/xtian-miller.jpg      20180621070148
http://xtian.design/dist/images/clouds.jpg            20180719021615
http://xtian.design/dist/images/favicon.ico           20180621025426
http://xtian.design/dist/images/apple-touch-icon-152x152.png  20180620194510
http://xtian.design/dist/fonts/352AB7_0_0.woff2       20180719015832
http://xtian.design/dist/fonts/SuisseIntl-*-WebS.woff2 2018071901*
```

Note the fonts live under `/dist/fonts/`, not `/fonts/`. The `<head>` CSS
requested `/fonts/...`, which 404s in the archive; the real captures are
under `/dist/fonts/`.

## Handy queries

List every capture of a path (JSON):

```sh
curl 'https://web.archive.org/cdx/search/cdx?url=xtian.design/dist/images/*&output=json&fl=timestamp,original,statuscode&collapse=urlkey'
```

Fetch the nearest capture of a specific date:

```sh
curl -O 'https://web.archive.org/web/20180719id_/http://xtian.design/dist/images/clouds.jpg'
```
