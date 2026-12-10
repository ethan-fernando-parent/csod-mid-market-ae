# branded-assets

Exact Cornerstone brand artwork, shared by every element that shows the logo.

| Path | What it is |
|---|---|
| `logo/cornerstone-logo.svg` | Full logo: the logomark plus the 11-path wordmark, ink `#141414`, viewBox `0 0 938.7 146.4` |
| `logo/cornerstone-logomark.svg` | Logomark alone, Cornerstone orange `#FA4616`, viewBox `0 0 145.6 146.4` |

The paths are taken from the v8 panel document's preloader by `tools/extract_elements.py`, which rewrites this folder when it is run. Don't redraw or retype the logo: the wordmark is outlined paths, not a font. `logo-INT/csod-click-to-expand` embeds these same paths in its JS.
