#!/usr/bin/env python3
"""Combine the multi-file Prism Seal & Backing Card Studio back into one standalone HTML file.

Automatically discovers module order from the <script src="js/..."> tags in index.html.
"""

# glues all js modules + css back into one portable html file (slush-casting for web apps)
from pathlib import Path
import argparse
import base64
import re

ROOT = Path(__file__).resolve().parent
OUT_FILE = ROOT / "prism_seal_studio_bundled.html"

SCRIPT_TAG_RE = re.compile(r'<script\s+(?:defer\s+)?src="(js/[^"]+\.js)"\s*></script>')
SCRIPT_BLOCK_RE = re.compile(
    r'(?:\s*<!--\s*Studio Modules[^\n]*-->)?(?:\s*(?:<!--[^\n]*-->\s*)?<script\s+(?:defer\s+)?src="js/[^"]+\.js"\s*></script>)+'
)
STYLE_LINK_RE = re.compile(r'<link\s+rel="stylesheet"\s+href="styles\.css"\s*/?>')



def load_css_with_imports(root: Path) -> str:
    entry = (root / "styles.css").read_text(encoding="utf-8")
    def repl(match):
        rel = match.group(1)
        p = root / rel
        if not p.is_file():
            return match.group(0)
        layer = match.group(0)
        m_l = re.search(r"layer\(([^)]+)\)", layer)
        lname = m_l.group(1) if m_l else "default"
        return f"/* === {rel} [layer:{lname}] === */\n" + p.read_text(encoding="utf-8")
    expanded = re.sub(r'@import\s+url\(["\']?(css/[^"\')]+)["\']?\)(?:\s*layer\([^)]+\))?;', repl, entry)
    expanded = re.sub(r'^@layer\s+[^;]+;\s*$', '', expanded, flags=re.M)
    return expanded

def main():
    parser = argparse.ArgumentParser(description="Bundle Haku Press Studio into a standalone HTML file.")
    parser.add_argument("--out", default=OUT_FILE.name, help="Output filename (default: prism_seal_studio_bundled.html)")
    args = parser.parse_args()
    out_path = Path(args.out) if Path(args.out).is_absolute() else ROOT / args.out
    import check_studio
    check_studio.run_checks(ROOT)
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = load_css_with_imports(ROOT)

    for filename,mime in [('favicon.svg','image/svg+xml'),('apple-touch-icon.png','image/png')]:
        data=base64.b64encode((ROOT/filename).read_bytes()).decode('ascii')
        html=html.replace('href="'+filename+'"','href="data:'+mime+';base64,'+data+'"')
    # Strip web app manifest link/loader in standalone file:// HTML to avoid console errors
    html = re.sub(r'\s*<link\s+rel="manifest"\s+href="manifest\.webmanifest"\s*/?>', '', html)
    html = re.sub(r'\s*<script\s+id="manifestLoader">.*?</script>', '', html)
    # Inline styles.css
    html, css_count = STYLE_LINK_RE.subn(lambda _m: f"<style>\n{css}\n  </style>", html, count=1)
    if css_count != 1:
        raise RuntimeError("Could not locate <link rel='stylesheet' href='styles.css'> in index.html")

    # Discover JS modules in exact dependency order from index.html
    js_order = SCRIPT_TAG_RE.findall(html)
    if not js_order:
        raise RuntimeError("No <script src='js/...'> tags found in index.html")

    missing = [rel for rel in js_order if not (ROOT / rel).is_file()]
    if missing:
        raise FileNotFoundError(f"Missing JS module(s) referenced in index.html: {', '.join(missing)}")

    # Combine JS files into one <script> block (keeping EMBEDDED_STATE inline right above it)
    parts = ["  <script>\n    (function () {\n      'use strict';\n"]
    def inline_font(match):
        fpath = ROOT / match.group(1)
        if not fpath.is_file():
            return match.group(0)
        b64 = base64.b64encode(fpath.read_bytes()).decode("ascii")
        return f'"data:font/woff;base64,{b64}"'

    for rel in js_order:
        code = (ROOT / rel).read_text(encoding="utf-8")
        if rel == "js/typefaces.js":
            code = re.sub(r'"(fonts/[^"]+\.woff)"', inline_font, code)
        code = re.sub(r"^\s*'use strict';\s*", "", code, count=1)
        parts.append(f"\n      /* === {rel} === */\n{code}\n")
    parts.append("    })();\n  </script>")
    combined_script = "".join(parts)

    # Replace the external <script src="js/..."> block using a lambda so JS backslashes stay verbatim
    new_html, count = SCRIPT_BLOCK_RE.subn(lambda _m: "\n" + combined_script, html, count=1)
    if count != 1:
        raise RuntimeError("Could not locate external <script src='js/...'> block in index.html")

    def vendor(match):
        code = (ROOT / match.group(1)).read_text(encoding="utf-8")
        return "<script>\n" + code.replace("</script", "<\\/script") + "\n</script>"
    new_html = re.sub(r'<script (?:defer )?src="(vendor/[^"]+\.js)"></script>', vendor, new_html)

    # Inline on-demand lazy libraries so the single-file bundle remains 100% offline
    lazy_libs = [
        "vendor/jszip.min.js",
        "vendor/pdf-lib.min.js",
        "vendor/opentype.min.js",
        "vendor/imagetracer_v1.2.6.min.js",
        "vendor/jsQR.min.js",
        "js/colour-engine.js",
        "js/crest-paths.js",
        "js/creatures.js",
    ]
    lazy_tags = "\n".join(
        "<script>\n" + (ROOT / lib).read_text(encoding="utf-8").replace("</script", "<\\/script") + "\n</script>"
        for lib in lazy_libs
        if (ROOT / lib).is_file()
    )
    new_html = new_html.replace("</head>", lazy_tags + "\n</head>", 1)
    css = (ROOT / "vendor/layout.css").read_text(encoding="utf-8")
    new_html = new_html.replace('<link rel="stylesheet" href="vendor/layout.css" />','<style>'+css+'</style>')
    new_html=new_html.replace('<link rel="stylesheet" href="vendor/coloris.min.css" />',"<style>"+(ROOT/"vendor/coloris.min.css").read_text(encoding="utf-8")+"</style>")
    notices=(ROOT / "vendor/NOTICES.txt").read_text(encoding="utf-8")
    new_html=new_html.replace('</head>', '<script type="text/plain" id="vendorLicenses">'+notices.replace('</script','<\\/script')+'</script>\n</head>',1)
    out_path.write_text(new_html, encoding="utf-8")
    check_studio.verify_bundle(out_path)
    print(f"Bundled {len(js_order)} JS modules into: {out_path} ({out_path.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
