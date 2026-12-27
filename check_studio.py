import json
#!/usr/bin/env python3
"""Static integrity validator for Haku Press Studio.

Checks:
1. No duplicate block-scoped `const`/`let` declarations inside any js/*.js module.
2. No duplicate top-level JS declarations across js/*.js modules.
3. No duplicate HTML `id="..."` attributes across index.html and js/tpl-*.js.
4. Balanced curly braces in styles.css.
"""
from collections import Counter
from pathlib import Path
import re


def strip_comments_and_strings(code: str) -> str:
    out = []
    i = 0
    n = len(code)
    while i < n:
        c = code[i]
        nxt = code[i + 1] if i + 1 < n else ""
        if c == "/" and nxt == "/":
            while i < n and code[i] != "\n":
                i += 1
        elif c == "/" and nxt == "*":
            i += 2
            while i + 1 < n and not (code[i] == "*" and code[i + 1] == "/"):
                if code[i] == "\n":
                    out.append("\n")
                i += 1
            i += 2
        elif c in ("'", '"', "`"):
            q = c
            out.append(" ")
            i += 1
            while i < n and code[i] != q:
                if code[i] == "\\":
                    i += 2
                else:
                    if code[i] == "\n":
                        out.append("\n")
                    i += 1
            i += 1
        else:
            out.append(c)
            i += 1
    return "".join(out)


def find_block_dup_decls(raw: str):
    cleaned = strip_comments_and_strings(raw)
    stack = [{}]
    dups = []
    line_no = 1
    i = 0
    n = len(cleaned)
    paren_depth = 0
    in_for_header = False
    for_paren_start = -1
    while i < n:
        c = cleaned[i]
        if c == "\n":
            line_no += 1
            i += 1
        elif c == "{":
            stack.append({})
            i += 1
        elif c == "}":
            if len(stack) > 1:
                stack.pop()
            i += 1
        elif c == "(":
            paren_depth += 1
            i += 1
        elif c == ")":
            if in_for_header and paren_depth == for_paren_start:
                in_for_header = False
            paren_depth = max(0, paren_depth - 1)
            i += 1
        else:
            if cleaned[i : i + 3] == "for" and (i == 0 or not (cleaned[i - 1].isalnum() or cleaned[i - 1] in "_$")):
                m_for = re.match(r"for\s*(?:await\s*)?\(", cleaned[i:])
                if m_for:
                    in_for_header = True
                    for_paren_start = paren_depth + 1
                    paren_depth += 1
                    i += m_for.end()
                    continue
            if not in_for_header:
                m = re.match(r"(?<![A-Za-z0-9_$.])(const|let)\s+([A-Za-z_$][A-Za-z0-9_$]*)\b", cleaned[i:])
                if m:
                    name = m.group(2)
                    scope = stack[-1]
                    if name in scope:
                        dups.append((name, scope[name], line_no))
                    else:
                        scope[name] = line_no
                    i += m.end()
                    continue
            i += 1
    return dups


def run_checks(root: Path) -> None:
    root = Path(root)
    js_dir = root / "js"
    block_errors = []
    top_decls = {}
    for p in sorted(js_dir.glob("*.js")):
        if p.name == "colour-engine.js":
            continue
        raw = p.read_text(encoding="utf-8")
        for name, first_ln, dup_ln in find_block_dup_decls(raw):
            block_errors.append(f"{p.name}: duplicate `{name}` at line {dup_ln} (first declared line {first_ln})")
        for idx, line in enumerate(raw.splitlines(), 1):
            m = re.match(r"^(?:async\s+)?(?:function|const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)", line)
            if m:
                top_decls.setdefault(m.group(1), []).append((p.name, idx))

    if block_errors:
        raise RuntimeError("Block-scope JS declaration errors:\n  " + "\n  ".join(block_errors))

    top_dups = {k: v for k, v in top_decls.items() if len(v) > 1}
    if top_dups:
        raise RuntimeError(f"Duplicate top-level JS declarations: {top_dups}")

    html_sources = [root / "index.html", *(root / "js" / f for f in ("tpl-card-panes.js", "tpl-sticker-panes.js", "tpl-modals.js"))]
    all_html = "".join(p.read_text(encoding="utf-8") for p in html_sources if p.is_file())
    dup_ids = {k: v for k, v in Counter(re.findall(r'\bid="([^"${}]+)"', all_html)).items() if v > 1}
    if dup_ids:
        raise RuntimeError(f"Duplicate HTML IDs: {dup_ids}")

    css_txt = (root / "styles.css").read_text(encoding="utf-8")
    if css_txt.count("{") != css_txt.count("}"):
        raise RuntimeError("Unbalanced curly braces in styles.css")

    # The vendor reset is unlayered. Layered imports would lose to it in
    # index.html even though the standalone bundle looked correct.
    modules = re.findall(r'@import\s+url\("([^"]+)"\);', css_txt)
    if not modules or len(modules) != css_txt.count("@import"):
        raise RuntimeError('Use plain @import url("css/module.css"); without cascade layers')
    for rel in modules:
        sheet = (root / rel).read_text(encoding="utf-8")
        if sheet.count("{") != sheet.count("}"):
            raise RuntimeError(f"Unbalanced curly braces in {rel}")

    i18n_path = root / "js/i18n.js"
    if i18n_path.is_file():
        i18n_txt = i18n_path.read_text(encoding="utf-8")
        m_map = re.search(r"const I18N_TEXT_MAP = \{([\s\S]*?)\n\};", i18n_txt)
        if m_map:
            raw_keys = re.findall(r"^\s*(?:'([^']+)'|([A-Za-z0-9_]+)):\s*\[", m_map.group(1), re.M)
            dup_i18n = {k: v for k, v in Counter(a or b for a, b in raw_keys).items() if v > 1}
            if dup_i18n:
                raise RuntimeError(f"Duplicate keys in I18N_TEXT_MAP: {dup_i18n}")

    ver_path = root / "VERSION"
    if ver_path.is_file():
        ver = ver_path.read_text(encoding="utf-8").strip()
        sw_txt = (root / "sw.js").read_text(encoding="utf-8")
        app_txt = (root / "js/app.js").read_text(encoding="utf-8")
        if f"prefix + '{ver}'" not in sw_txt:
            raise RuntimeError(f"sw.js version mismatch (expected {ver})")
        if f"Haku Press Studio v{ver}" not in app_txt:
            raise RuntimeError(f"js/app.js version mismatch (expected v{ver})")
        state_path = root / "js/state.js"
        if state_path.is_file():
            state_txt = state_path.read_text(encoding="utf-8")
            if f"STUDIO_VERSION = '{ver}'" not in state_txt:
                raise RuntimeError(f"js/state.js STUDIO_VERSION mismatch (expected {ver})")


def verify_bundle(bundle_path: Path) -> None:
    txt = Path(bundle_path).read_text(encoding="utf-8")
    if "manifest.webmanifest" in txt:
        raise RuntimeError("Bundled HTML still references manifest.webmanifest")
    rel_scripts = re.findall(r'<script[^>]+src="(?:js|vendor)/[^"]+"', txt)
    if rel_scripts:
        raise RuntimeError(f"Bundled HTML has un-inlined relative scripts: {rel_scripts[:5]}")
    rel_css = re.findall(r'<link[^>]+href="(?:styles\.css|vendor/[^"]+)"', txt)
    if rel_css:
        raise RuntimeError(f"Bundled HTML has un-inlined relative stylesheets: {rel_css[:5]}")
    if "data:font/woff;base64," not in txt:
        raise RuntimeError("Bundled HTML is missing embedded base64 WOFF fonts")


if __name__ == "__main__":
    run_checks(Path(__file__).resolve().parent)
    print("check_studio.py: all JS scope, top-level, HTML ID, and CSS checks passed.")
