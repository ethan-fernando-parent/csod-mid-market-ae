#!/usr/bin/env python3
"""Segment the CSOD panel document's CSS into reusable design elements.

Usage (from the repository root):
    python3 csod-design-elements/tools/extract_elements.py \
        csod-panel-document/cornerstone-bramble-role-play.html

The panel document was built in revision passes: a later rule often overrides
an earlier one for the same element. This tool therefore never rewrites CSS.
It parses the single <style> block into rules (remembering any @media wrapper),
keeps the rules that belong to each element in their original order, and
writes them out unchanged. Grouped selectors such as `.stat,.rc,.node{...}` are
trimmed to the selectors that belong to the element, so `.rc{...}` is emitted
with the same declarations.

Only the generated `*.css` files (and the icons/logos) are written by this
tool. Demos, JavaScript adapters and READMEs are maintained by hand.
"""
import base64
import hashlib
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # csod-design-elements/


# --------------------------------------------------------------------- parse
def strip_comments(css):
    return re.sub(r"/\*.*?\*/", "", css, flags=re.S)


def parse(css, ctx=None, out=None):
    out = [] if out is None else out
    i, n = 0, len(css)
    while i < n:
        while i < n and css[i] in " \t\r\n":
            i += 1
        j = css.find("{", i)
        if i >= n or j < 0:
            break
        head = css[i:j].strip()
        depth, k = 0, j
        while k < n:
            if css[k] == "{":
                depth += 1
            elif css[k] == "}":
                depth -= 1
                if depth == 0:
                    break
            k += 1
        inner = css[j + 1:k]
        if head.startswith(("@media", "@supports")):
            parse(inner, head, out)
        elif head.startswith("@keyframes"):
            out.append({"ctx": ctx, "sel": head, "body": inner, "kind": "keyframes"})
        elif head.startswith("@font-face"):
            out.append({"ctx": ctx, "sel": head, "body": inner, "kind": "font"})
        else:
            out.append({"ctx": ctx, "sel": head, "body": inner, "kind": "rule"})
        i = k + 1
    return out


def split_selectors(sel):
    """Split on top-level commas only (not inside :is()/:not()/:has())."""
    parts, depth, cur = [], 0, ""
    for ch in sel:
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
        if ch == "," and depth == 0:
            parts.append(cur.strip())
            cur = ""
        else:
            cur += ch
    parts.append(cur.strip())
    return parts


def select(rules, pattern, exclude=None, body=None):
    """Rules whose selectors match `pattern` (regex), trimmed to the matches."""
    inc = re.compile(pattern)
    exc = re.compile(exclude) if exclude else None
    res = []
    for r in rules:
        if r["kind"] != "rule":
            continue
        if body and not re.search(body, r["body"]):
            continue
        hit = [s for s in split_selectors(r["sel"]) if inc.search(s) and not (exc and exc.search(s))]
        if hit:
            res.append(dict(r, sel=",".join(hit)))
    return res


def keyframes_for(chosen, rules, extra=()):
    names = set(extra)
    for r in chosen:
        for m in re.finditer(r"animation(?:-name)?\s*:\s*([^;}]+)", r["body"]):
            names.update(t for t in re.split(r"[\s,]+", m.group(1)) if t)
    return [r for r in rules if r["kind"] == "keyframes" and r["sel"].split()[1] in names]


def render(rules):
    lines, cur = [], None
    for r in rules:
        if r["ctx"] != cur:
            if cur is not None:
                lines.append("}")
            if r["ctx"] is not None:
                lines.append(r["ctx"] + "{")
            cur = r["ctx"]
        lines.append(("  " if cur else "") + r["sel"] + "{" + r["body"] + "}")
    if cur is not None:
        lines.append("}")
    return "\n".join(lines) + "\n"


# --------------------------------------------------------------------- specs
# (output path relative to csod-design-elements/, include regex, exclude regex, note)
SPECS = [
    ("design/brand-tokens.css", r"^:root$", None,
     "Brand custom properties: Cornerstone orange, ink, warm off-white, spring easing."),
    ("design/typography.css",
     r"^(\*|html|body|h1|h2|h3|p|button|button:focus-visible|input:focus-visible|\.kick|\.hint|\.sh|\.pill|\.sr)$",
     None, "Base type scale and focus rings (font: Salesforce Sans, see design/README.md)."),
    ("dynamic-ui-displays/liquid-glass-ui/reference/liquid-glass.css",
     r"^\.glass|^#s[0-3R] \.glass|^\.seg$", None,
     "v8 Liquid Glass material: frosted fill, pointer specular (::before), rim (::after), "
     "per-chapter variants (#s1/#s2/#s3/#sR) and the refractive nav pass (#lgr)."),
    ("dynamic-background/csod-logo-ninja/logomark-field.css", r"^#bgf", None,
     "Warm blob field with rising, swaying logomark bubbles (+ dormant cool layer)."),
    ("logo-INT/csod-parent-home/logo-preloader.css", r"^#(intro|wipe|skip)\b", None,
     "Logo preloader overlay, orange circular wipe and skip button."),
    ("home-screen-animations/hero-reveal/hero-reveal.css",
     r"^\.scene|\[data-a\]|^\.(hero|hero-top|hname|hbody|stats|stat|ic)\b", r"^\.scene\.play \.bar|^\.stat,",
     "Chapter scene fade, staggered rise-in, hero card and count-up stat tiles."),
    ("interactive-elements/interactive/segmented-control/segmented-control.css", r"^\.seg\b|^\.tab\b|^\.tab\[|^\.tab:", r"^\.tabs",
     "Glass chapter switcher with a sliding, squashing thumb."),
    ("interactive-elements/interactive/expanding-cards/expanding-cards.css",
     r"^\.reality|^\.rc\b|^::view-transition|^\.opr\b", None,
     "Hover-to-expand glass cards using the View Transitions API."),
    ("interactive-elements/interactive/value-pipeline/value-pipeline.css",
     r"^(#s2 )?\.(sl-pipe|sl-link|stg|badge|exs|bas|ba|bf|af|ar|cols|rail|fh|am2|vs)\b|^#s2 \.glass", r"^#s3|\.rz-",
     "3-phase pipeline: 3D-tilting glass stages that expand, joined by animated flow links."),
    ("interactive-elements/interactive/glass-toggle/glass-toggle.css", r"^\.pb-tg|^\.pb-sw|^\.rz-tg", None,
     "Glass switch with an orange lit track (and compact .rz-tg size)."),
    ("interactive-elements/interactive/glass-range-slider/glass-range-slider.css",
     r"^input\[type=range\]$|^\.rs\b|^\.rr\b|^\.hb\b|^#rzSl", None,
     "Glass range slider with gradient fill (--fill) and squash-on-drag thumb."),
]

ICON_NAMES = ["people", "warehouse", "acquisitions"]


def main(src):
    html = open(src, encoding="utf-8").read()
    sha = hashlib.sha1(html.encode("utf-8")).hexdigest()
    css = re.search(r"<style>(.*?)</style>", html, re.S).group(1)
    rules = parse(strip_comments(css))
    print(f"parsed {len(rules)} rules from {os.path.basename(src)} (sha1 {sha[:12]})")

    for path, inc, exc, note in SPECS:
        chosen = select(rules, inc, exc)
        chosen += keyframes_for(chosen, rules)
        # keep source order
        order = {id(r): k for k, r in enumerate(rules)}
        by_key = {(r["ctx"], r["sel"], r["body"]): r for r in chosen}
        chosen = sorted(by_key.values(), key=lambda r: next(
            k for k, x in enumerate(rules) if x["body"] == r["body"] and x["ctx"] == r["ctx"]))
        header = (
            "/* " + note + "\n"
            "   Extracted verbatim, in source order, from csod-panel-document/" + os.path.basename(src) + "\n"
            "   (source sha1 " + sha + ", " + str(len(chosen)) + " rules).\n"
            "   Generated by tools/extract_elements.py: do not edit by hand, regenerate instead.\n"
            "   Needs design/brand-tokens.css for var(--o), var(--sp), var(--ink) etc. */\n"
        )
        out = os.path.join(ROOT, path)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        with open(out, "w", encoding="utf-8") as f:
            f.write(header + render(chosen))
        print(f"  {path:62s} {len(chosen):4d} rules")

    # icons: the three inline PNG masks used by the hero stat tiles (people, warehouse, acquisitions)
    icons = re.findall(r'--ic:url\(data:image/png;base64,([A-Za-z0-9+/=]+)\)', html)
    icon_dir = os.path.join(ROOT, "design", "icons")
    os.makedirs(icon_dir, exist_ok=True)
    for name, b64 in zip(ICON_NAMES, icons):
        with open(os.path.join(icon_dir, name + ".png"), "wb") as f:
            f.write(base64.b64decode(b64))
    print(f"  design/icons/: {len(icons)} PNG masks")

    # logos: wordmark letters (#letters) + logomark (#mark) from the preloader SVG
    letters = re.findall(r'<path class="lt" d="([^"]+)"', html)
    mark = re.search(r'<path id="mark"[^>]* d="([^"]+)"', html).group(1)
    logo_dir = os.path.join(ROOT, "branded-assets", "logo")
    os.makedirs(logo_dir, exist_ok=True)
    with open(os.path.join(logo_dir, "cornerstone-logomark.svg"), "w") as f:
        f.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 145.6 146.4" role="img" aria-label="Cornerstone">'
                f'<path fill="#FA4616" d="{mark}"/></svg>\n')
    with open(os.path.join(logo_dir, "cornerstone-logo.svg"), "w") as f:
        f.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 938.7 146.4" role="img" aria-label="Cornerstone">'
                '<g fill="#141414">' + "".join(f'<path d="{d}"/>' for d in letters) + "</g>"
                f'<path fill="#FA4616" d="{mark}"/></svg>\n')
    print(f"  branded-assets/logo/: wordmark ({len(letters)} letter paths) + logomark")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
