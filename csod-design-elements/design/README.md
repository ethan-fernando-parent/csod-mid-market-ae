# design

Brand foundations from the v8 panel document. **Preview:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/design/

| File | What it is |
|---|---|
| `brand-tokens.css` | `:root` custom properties: `--o` #FA4616 (Cornerstone orange), `--o2`, `--ot`, `--k` ink, `--g`, `--l`, `--p` warm off-white #F9F6F4, `--w`, `--ink` #0F172A, `--ink2`, and `--sp`, the spring easing `cubic-bezier(.22,1,.36,1)` |
| `typography.css` | Base type scale (h1–h3, body 16/1.55), `.kick` chapter label, `.sh` section heading, `.hint`, `.pill`, `.sr` (screen-reader only), focus rings |
| `icons/` | The three hero-stat icons (people, warehouse, acquisitions) as PNG masks, used through `--ic:url(...)` with CSS `mask` |

The Cornerstone logo and logomark SVGs live in [`../branded-assets/logo/`](../branded-assets/logo/).

Every other element links `brand-tokens.css`, since its CSS uses `var(--o)`, `var(--sp)` and `var(--ink)`.

**Font:** the document embeds *Salesforce Sans* as base64. It isn't redistributed here. The stacks fall back to Arial/Helvetica; install or self-host your licensed copy to match the document exactly.
