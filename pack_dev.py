"""Build a lightweight source ZIP for AI chats (excludes static fonts, vendor libs, docs, and huge data tables)."""
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parent
SKIP_DIRS = {"fonts", "vendor", "docs", "dist", "__pycache__", ".git", ".dist-hashes"}
SKIP_FILES = {
    "js/crest-paths.js",
    "js/creatures.js",
    "js/colour-engine.js",
    "prism_seal_studio_bundled.html",
}

def main():
    ver_file = ROOT / "VERSION"
    ver = ver_file.read_text(encoding="utf-8").strip() if ver_file.is_file() else "dev"
    out_name = f"Haku_Press_Dev_v{ver}.zip"
    out_path = ROOT / out_name
    top = f"Haku_Press_Dev_v{ver}/"
    count = 0
    with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_DEFLATED) as zout:
        for p in sorted(ROOT.rglob("*")):
            if not p.is_file():
                continue
            rel = p.relative_to(ROOT)
            rel_str = rel.as_posix()
            if any(part in SKIP_DIRS or part.startswith(".") for part in rel.parts):
                continue
            if rel_str in SKIP_FILES or p.suffix in {".zip", ".png", ".woff", ".woff2"}:
                continue
            zout.write(p, top + rel_str)
            count += 1
    print(f"Packed {count} files into {out_name} ({out_path.stat().st_size:,} bytes)")

if __name__ == "__main__":
    main()
