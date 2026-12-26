"""Capture fresh docs/ screenshots using Playwright against a local server."""
from pathlib import Path
import subprocess, sys, time

ROOT = Path(__file__).resolve().parent
DOCS = ROOT / "docs"
DOCS.mkdir(exist_ok=True)

SHOTS = [
    ("create_latest.png", {"width": 1440, "height": 900}, None),
    ("mobile_create_latest.png", {"width": 390, "height": 844}, None),
    ("aizome_create_latest.png", {"width": 1440, "height": 900}, "aizome"),
    ("shiro_create_latest.png", {"width": 1440, "height": 900}, "shiro"),
]

def main():
    port = 4173
    srv = subprocess.Popen([sys.executable, "serve.py", "--port", str(port)], cwd=ROOT)
    try:
        time.sleep(1.0)
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            browser = p.chromium.launch()
            for filename, viewport, theme in SHOTS:
                page = browser.new_page(viewport=viewport)
                page.goto(f"http://127.0.0.1:{port}/", wait_until="networkidle")
                if theme:
                    page.evaluate(f"document.body.dataset.theme = '{theme}'")
                    page.wait_for_timeout(150)
                page.screenshot(path=str(DOCS / filename), full_page=False)
                page.close()
            browser.close()
    finally:
        srv.terminate()
        srv.wait(timeout=5)

if __name__ == "__main__":
    main()
