# Haku Press Studio

I built this to design 48–60mm holographic prism seals, 63×88mm backing cards, folded sofubi bag headers, and ofuda strips in the browser without fighting print-shop templates every time I do a small toy run.

Everything runs locally in your browser with no backend or login. Projects autosave to IndexedDB—use **Save JSON** if you want a backup file or plan to move between browsers.

## Running it

- **Locally:** Open `index.html` in a modern browser, or serve the folder with any static server.
- **GitHub Pages:** Upload `index.html`, `styles.css`, `js/`, `fonts/`, and `vendor/` to your repo root.
- **Single-file portable build:** Run `python3 bundle.py` to glue the whole studio (including fonts and libraries) into one offline `prism_seal_studio_bundled.html`.

## What's in the box

- **Prism stickers (48 / 52 / 60mm):** Classic Japanese borders, die-cut shapes, simulated foil stocks, selective foil knockout patterns (Spot White block vs. metallic tint), and looping shimmer GIFs.
- **Backing cards & headers:** 63×88mm backing cards with 3mm bleed, folded bag headers with 3D poly-bag preview, ofuda sealing strips, vector QR codes, and barcodes.
- **Print prepress:** Spot White underbase masks, 300% total ink coverage warnings, SVG text-to-outlines, layered PSDs, and A4/A3/Letter gang-run PDFs.
- **Languages:** UI switches between English, Japanese, Traditional/Simplified Chinese, Korean, and Thai without touching your artwork text.

Third-party library licenses are listed in `vendor/NOTICES.txt`.
