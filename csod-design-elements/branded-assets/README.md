# branded-assets

The Cornerstone brand foundations: the exact logo artwork, and the colours, type and icons every element uses.

| Path | What it is |
|---|---|
| `logo/cornerstone-logo.svg` | Full logo: the logomark plus the 11-path wordmark, ink `#141414`, viewBox `0 0 938.7 146.4` |
| `logo/cornerstone-logomark.svg` | Logomark alone, Cornerstone orange `#FA4616`, viewBox `0 0 145.6 146.4` |
| [`design/`](design/) | Brand tokens, type scale, stat icons |

The logo paths are taken from the v8 panel document's preloader by `tools/extract_elements.py`, which rewrites `logo/` and the generated files in `design/` when it is run. Don't redraw or retype the logo: the wordmark is outlined paths, not a font. `logo-INT/csod-click-to-expand` embeds these same paths in its JS.
