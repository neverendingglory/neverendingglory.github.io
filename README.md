# Haku Press Studio 40.4

[Open the studio](https://neverendingglory.github.io/)

Design Japanese-style collectible stickers, their backing cards and folded sofubi bag headers in a browser. Start with an image or make a head in **Design Lab → Builder**.

![A six-eyed head drawn in Builder, followed by the Vintage kaiju and Ukiyo-e versions of the same sticker](docs/process.png)

## Changes in 40.4

- New heads start at 80%. **Auto-fit art** and the head placement reset centre the artwork, clear the rotation and leave room for the name and lower plate. A crowded design can use a smaller head. Long names still fit to the available width. Saved custom sizes remain unchanged until you reset or replace the artwork.
- Independent cards keep their own branding when duplicated. If a series includes an independent card, the release ZIP includes a front, back and two-sided PDF for each sticker. Match each pair using the backingPrefix in plate_manifest.json.
- On narrow screens, use **View** beside the zoom controls for more canvas options. The series strip lets you switch stickers directly.
- The hosted editor caches its main tools after the first successful online installation. Fonts you have never used may still require a connection. For a portable copy, use the standalone HTML.

## Finding your way around

- Choose **Create**, **Studio** or **Production** in the dark top bar. **Menu** opens projects, artwork imports, keyboard help and the night theme. **Export** offers separate sticker and card images plus the release ZIP. Use **Save JSON** for an editable project. On phones it lives under **Menu**.
- Drag the desktop sidebar divider or focus it with the keyboard and use the arrow keys. Double-click it to restore the default width. **Manage** in Studio and Production contains series operations.
- **Focus** hides the editor, rulers and print guides for a clean preview. Select it again or press Escape to return. Fit adjusts to the available space. These view changes do not alter exports.
- The three tiles in Create apply a look immediately to the active sticker and the shared backing card. Use **Undo** to go back.
- Select **Browse borders** under Studio’s sticker border selector or **Browse patterns** under the card pattern selector. **Preview local fonts** shows your title in bundled and imported fonts. The regular dropdown retains the full list.
- The desktop **Design Lab** has a filterable tool list. The mobile version uses the tool selector above the preview.

## Make your first sticker

1. Open **Create**, choose a sample or select **Upload artwork**. A transparent PNG is a good starting point.
2. Type the character and store names. Matching card titles, maker credit and sticker nameplates follow the store name. Choose **Browse all 15 collections** to compare a treatment with your original, or try **Surprise me**.
3. Select **Download sticker PNG** for a 2048 × 2048 preview with artwork and any simulated stock. Clear areas stay transparent. The preview omits guides and bleed.

![Create workspace showing the artwork controls, sticker and both card faces](docs/create.png)

The images here are screenshots of digital designs made in the studio. Proof colour, foil, line weights and white coverage on the intended stock before printing.

## Moving around the preview

Drag the desk or a backing card to pan. Turn on **Pan** to drag anywhere, including over artwork. Turn it off to edit the artwork directly. **Fit** recentres the view. On touchscreens, tap a series thumbnail to change stickers.

## Workspaces

Use the three buttons at the start of the top toolbar. Gold marks the active workspace.

- **Create** opens on a first visit. Use the quick guide, save a favourite style or revisit a recent design.
- **Studio** exposes individual sticker and card controls. **Search** finds controls in the editing panels, Design Lab tools and collections. Some controls appear only when their parent option is enabled.
- **Production** opens print checks, print runs, ICC proofing, cut paths, releases and export settings.

The browser remembers your workspace and editor tabs. **Design Lab → History** offers up to eight local snapshots per project. Automatic snapshots are at least 90 seconds apart. Autosave can recover your last session in the same browser. Save a project JSON file before changing addresses, moving between editions or clearing browser storage. Favourites and recent styles are browser preferences and are separate from project JSON.

## Collections

![Collections preview with a sticker and both sides of the backing card](docs/themes.png)

The 15 studio designs cover Shōwa horror, Yōkai scroll, Jigoku, Gokuraku, Edo indigo, Vintage kaiju, Candy shop, Bōsōzoku, Matsuri, Family crest, Black lacquer, Ukiyo-e, Cyberpunk, Toxic horror and Secret edition. They are original design interpretations.

Use **Before** and **After** to inspect a design. Applying it changes the shared backing card even when you apply the sticker treatment to just one plate. A locked sticker surface keeps its stock. **Favourites** holds up to 60 styles, borders, title fonts and foils. **Recent** keeps the last 12 unique treatments. Saved styles reuse the current character and words. Custom foil files stay in their original project.

**Shuffle Style** changes the active sticker and both faces of the shared card in Sticker and Full Kit views. In card views it changes only the card. **Design Lab → Variations → Backing card** locks card settings for the session. Synced accents still follow the active sticker. One Undo restores the previous design.

## Run and publish

- For a portable copy, run `python3 bundle.py` and open `prism_seal_studio_bundled.html`. This embeds local libraries, illustration data and bundled fonts. Optional web fonts can require a connection.
- For development, open `index.html` directly or run `python3 -m http.server 8000` and visit `http://localhost:8000`. A local server avoids browser restrictions on reading font files for exports.
- For GitHub Pages, run `python3 deploy.py`. Upload the **contents** of `dist/` to the publishing root. The script also creates `Haku_Press_Pages_v40.4.zip` with the same layout. Keep source, tests and build tools on your development branch. If the domain changes, update both social image URLs in `index.html`.
- For the compact build, install esbuild 0.28.2 locally and run `python3 deploy.py --esbuild node_modules/.bin/esbuild`. The static application needs no Node runtime.
- The source uses Prettier 3.10.3 with the checked-in settings. Run `npx prettier --check "js/*.js" styles.css`. Generated vector paths, font manifests and third-party libraries are excluded.
- The Python tests use Playwright, Chromium and Pillow. After bundling and building, run `python3 tests/create.py` and `python3 tests/shuffle.py`. Set `CHROMIUM` to an installed executable if necessary.

For Japanese ornament source details see the manifests in the SVG downloads. Third-party notices are in [vendor/NOTICES.txt](vendor/NOTICES.txt).

## Themes & personalisation

- **Four interface themes:** Switch between **Washi 和紙**, **Sumi 墨**, **Shiro 白**, and **Aizome 藍染** under **Menu**, alongside **Density** (`Compact` / `Std` / `Roomy`) and **Text size** (`A-` / `A` / `A+`).
- **Direct canvas editing:** Drag artwork, use the corner resize and top rotation handles, click sticker elements to jump to their controls, double-click any plate in Full Kit to enlarge it, or right-click for quick actions.
- **Projects, branding & hanko:** Save multiple toy lines with visual thumbnails in **Projects**, store reusable studio **Branding Profiles**, export/import **Portable Styles**, and carve custom seals in **Design Lab → Hanko**.
- **Shared or independent backing cards:** Keep one shared series backing card across every plate, or toggle **This Plate Only** under **Backing Card → Style** for chase pulls and variants.
- **Installable offline app (PWA):** Add Haku Press Studio to your phone, tablet, or desktop home screen directly from GitHub Pages to use it offline.
