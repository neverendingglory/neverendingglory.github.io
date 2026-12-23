# Haku Press Studio 29.0

Open index.html in a current desktop browser or serve the extracted directory as a static site. For GitHub Pages keep index.html, styles.css, js/ and vendor/ together at the site root. No build is required. Run python bundle.py to generate the portable HTML edition.

The portable edition and source include the core libraries, demo artwork and default fonts. Optional fonts may need an internet connection. Save JSON before switching browsers, files or website addresses. Each may have separate browser storage.

## New in 29.0

Design Lab → Lettering (和文レタリング) stores a Japanese name, optional reading and Latin name on each plate. Choose the printed name independently of the interface. Check the suggested readings on the three sample characters. For custom names enter your own reading after editing the name. The reading appears above the title when Japanese is selected. Switch to Latin to recover the Latin title. Check the available space after changing the cut shape, border or title height.

Dela Gothic One and Yuji Boku work offline. Rare characters and custom fonts may require other fonts. Vertical labels and the paper seal strip support up to 12 ordinary Japanese characters. Common brackets and prolonged sound marks rotate for vertical text. Verify unusual punctuation and small lettering at actual size.

QR codes start off with no URL. Set your own URL before enabling them. Inspect legacy Instagram links, manufacturing origin, edition and safety copy before printing. Rolling a name preserves the current URL, QR caption and material field. Existing projects keep their saved artwork. Japanese interface coverage includes all Design Lab tabs and selected controls. Some longer instructions, output reports and alerts remain in English.

## New in 28.0

Open Design Lab → Light table to see the active plate on its own, in its backing card sleeve or beside the sleeve. Drag across the image, adjust the light position or press Play. Studio backgrounds, tilt, foil strength, gloss and white simulation are local to this view. Choose a foil stock on the desk to see the foil control. Clear areas reveal the surface or actual card underneath.

The spot-white preview uses the current white ink layers and choke. On foil, white ink blocks the spectral reflection while the laminate can still catch light. On clear stock the mask puts a white layer beneath the colour. The pink inspection overlay pauses playback and disables downloads until cleared. This is an illustration of the effect. Proof ink opacity and foil with the actual stock.

- PNG saves the current angle at 2000 × 2000 px or 2500 × 1600 px for paired views.
- Loop GIF creates 30 frames over three seconds. WebM renders 72 frames over three seconds where VP8 WebP encoding is supported. On browsers with only real-time WebM capture, keep the tab visible. Availability depends on browser support.
- The existing promotional export buttons now follow the seal cut geometry. Lineup images use the underlying sticker artwork with the selected surface.
- Run python tests/light.py with Playwright, Chromium and Pillow to check GIF decoding, mask controls, cut edges, looping and project integrity.

## New in 27.0

Open Design Lab → Bag Studio → Series export. Add a PNG, JPEG or WebP figure photo beside a plate. It overrides the shared figure in single previews and series exports. Click × to restore the shared fallback. Photo changes enter project history immediately. Close the panel and use the main Undo or Redo controls to reverse an assignment or a whole import. Use Save setup for the shared figure and bag controls.

- Match photos by filename accepts multiple files. Names can be the sticker badge (03.png), title (Tengu.webp) or both (03_Tengu.jpg). Separators and letter case are normalised. Suggestions use the printed badge even after reordering. Duplicate or unclear matches are skipped until you choose a plate. Review the thumbnails and apply the assignments together.
- Preview and export plate chooses a single package without changing the active desk selection. Series exports still use the ticked rows.
- Duplicating a sticker copies the photo assignment. Replacing either copy’s photo leaves the other unchanged. Fresh CSV rows start without a figure. Images stay in the project JSON, so save a local backup before changing files or browsers. Large photo collections can exceed browser storage. Exports from v26 cannot recover photos that were only in memory.
- Run python tests/photos.py with Playwright and Chromium for import, undo, duplication, reordering, project restoration, preview switching and export tests.

## New in 26.0

Go to Design Lab → Bag Studio → Series export. Choose the plates, select the PNG views and set the square image size to 1200 or 2400 pixels. Each plate uses its own seal, header title, linked character credit, foil and synchronised ink colours. Shared card settings, custom header art and manually edited credits are retained. The current Bag Studio settings apply to the selection without needing to save them first.

Starting in 27.0, individual overrides persist with the project. The photo dimensions are estimated from the available bag space. Check the resulting visual proof before ordering stock.

- A4 contact sheet produces a PDF of front and back pairs. Short pages of up to three packages also show the seal detail when a seal is included. These images are visual references and do not have a physical scale.
- Series ZIP adds the requested PNGs in numbered folders and a Series.json manifest. The manifest lists plate numbers, titles, stock, file names and photo choices. Original photo files are excluded.
- Cancel stops after the current render and discards the incomplete download. Large exports hold compressed images in browser memory. Select fewer plates per run if needed.
- Run python tests/series.py with Playwright and Chromium for cancellation, pagination, subset selection, image dimensions, photo overrides, linked titles and project integrity.

## New in 25.0

Design Lab → Bag Studio renders the front and back of the active package. Choose a card and seal, a loose seal or a figure photograph. Set the header dimensions in the Header inspector. The bag width follows the header. Visible bag length starts below the fold-over header. This is a flat mockup. Check actual bag depth, seams, toy thickness, hole position and trim with a physical sample.

- Clear stock offers a spot-white preview using the current mask layers and choke. The backing card shows through unprinted areas. Foil shows the selected simulation. These product photos include art irrespective of the artwork print switch.
- Front and back share the same scale, folded header, staple placement and insert size. The loose seal uses a plain liner. The rear view mirrors the figure photo. Allow space for the photo above the insert. PNG with transparency works best.
- Save setup keeps your settings and uploaded image in the project, including its JSON. It also updates the header finish and staples. The separate Header flip preview and six older Mockups scenes retain their own layouts.
- PNG creates a 2400 px square. All views ZIP includes the pair and both individual sides. Transparent removes the studio background and keeps the simulated film.
- Run python tests/bag.py with Playwright and Chromium to exercise mask changes, photo storage, size warnings and downloads.

## New in 24.0

Open Design Lab → Card fit. The three cards show the active artwork at 48, 52 and 60 mm. Select a card, check Fit pocket to seal and apply to update the whole series. Turn off Show seal to inspect the printed artwork beneath. Print guides and the temporary sleeve visibility switch affect only this comparison. The clear-area switch follows the desk preference and saves with Apply.

The standard 63 × 88 mm card keeps its 50 mm pocket unless you enable fitting. Older projects also retain this layout. With fitting enabled the printed pocket follows the seal size with 1 mm on each side. The 60 mm seal uses a single 62 mm frame and a smaller front header. Its frame centreline sits 0.5 mm from the side trim, outside the 57 mm safe width. Confirm trim tolerance with your printer. The physical bag or sleeve is unchanged.

The A4 fitting sheet uses the active artwork and the comparison panel’s current fit setting. Print at actual size on landscape A4, check the 100 mm bar and cut out the six samples. The PDF simulates the surface, excludes bleed and keeps seals separate from cards. Production cards still omit the seal. The kit manifest includes seal and pocket sizes. Use python tests/fit.py to check the comparison, clear preview, size controls, project compatibility, PDF generation and narrow layouts.

## New in 23.0

- Open Design Lab → Surfaces to compare the sticker, sleeve and a 640 px trim PNG rendered by the export code. Checks mark fully transparent areas. Foil reflections on the desk can move while a PNG has fixed lighting. The transparency checkbox affects print exports across the project. Save settings to commit changes.
- Protect a plate’s surface from Shuffle and Variations or copy its surface settings to the series. This keeps other plates’ ink palettes. Some foil patterns take their hue from the ink palette. Explicit surface or theme selections can still change a protected surface.
- The 63 × 88 mm backing card retains the original 50 mm pocket. Sleeve previews now show actual 48, 52 and 60 mm seal sizes. Larger seals overlap the pocket. The 60 mm seal is raised slightly to keep its sleeve inside trim. Check for overlap with the header.
- Project JSON, local snapshots and history store transparency and artwork export choices. Older projects without these fields default to exporting artwork with transparent stock areas when opened as a replacement project.
- Head Art Touch-Up adds redo, solid inspection backgrounds and an All matches wand option for disconnected regions. Solid inspection colours stay out of the file. Reset restores the original at canvas size and can be undone before applying. Cancel discards the draft. Use Ctrl/Cmd+Z for undo and Ctrl/Cmd+Shift+Z or Ctrl/Cmd+Y for redo.
- Run python tests/surfaces.py with Python Playwright and Chromium to test sleeve sizing, transparency, surface locking, undo, redo, wand scope and project reload.

## New in 22.0

- On narrow screens use Expand or Shrink in the preview bar. The Design Lab menu replaces the horizontal tab strip.
- Builder adds Hair and Skin, plus a wraparound mouth. Choose a part under Adjust and drag on the preview. Lock it to exclude it from dragging and mutation.
- Foil adds Fractured opal and Spun silver. Their moving highlights simulate light on the desk. Static artwork uses a fixed highlight when background export is enabled.
- Print check shows the active plate at trim, the spot white mask and a pink overlay. Its A4 registration PDF has matching colour and mask pages. Print at actual size on separate sheets and check both 100 mm bars. The measurement field estimates the printed seal width without changing your design. Check actual ink, registration and stock with your printer.
- Run python tests/mobile.py with Playwright and Chromium to exercise the mobile preview, builder, paired foil and PDF download.

## Working in 21.0

- Open Layers to import extra images, reuse artwork from the project, or add text and ornaments. Drag items, shift-scroll to resize, or use the controls. Order added objects behind the head, over it or above the lettering. The original frame, main head and title keep their own controls. Apply layers to commit the group. Double-click text on the desk to edit it.
- Design Lab → Colourways → Recolour main head uses the shading of the original illustration. To restore the original head colours, clear the checkbox and apply a palette. Additional image layers retain their colours.
- Design Lab → Foil → Custom foil accepts a square texture. Set its repeat width and apply it to the current seal or series. See the surface and export rules below.
- Design Lab → Vectors lets you drag path points and Bézier handles on supported SVG paths.
- Design Lab → History keeps up to eight local snapshots per project. Automatic snapshots are spaced at least 90 seconds apart. Download important versions as JSON before clearing browser data or deleting a project.
- Design Lab → ICC proof can export the active seal as an 8-bit CMYK TIFF with embedded printer profile and unassociated alpha. The TIFF uses your resolution, bleed and transparency settings. Supply spot white and cutting paths separately. Check transparency support in your printer's software. PDFs remain RGB.

## Surface matching in 20.1

The active seal controls the surface on the desk, in the sleeve, in product mockups and in catalogues. Clear shows the editor checkerboard on both desk previews. To see the backing card through the clear areas, enable “Show card through clear sticker areas” under Card Front. The checkerboard is never printed. Transparent areas reveal the actual surface in mockups. Saved projects retain each seal’s selected surface. The former independent sleeve foil override is ignored.

Print exports still honour “Export with Transparent Background”. Leave it checked for real foil stock. Uncheck it to render the selected simulated surface into the artwork. Choose Foil on the seal itself to preview foil.

## Design Lab

- Variations renders 24 studies. Tick locks before Roll 24 or Shuffle Style. Artwork and wording stay fixed. Locks last until reload. Star favourites before choosing Show starred, Contact sheet PNG or Add starred as plates. Stars last until you leave the tab or reroll.
- Borders, Kit themes, Colourways, Foil and Rarity let you compare the current plate with different treatments. Apply to series updates all plates. Kit themes also update the shared backing card. Main head recolouring is optional.
- Foil is a simulation. The reflection slider adjusts the desk preview. Transparent exports intentionally omit the preview background. Check the real stock with a physical proof.
- Artwork lets you bring the entire head above the frame or title, or brush selected regions above both. Move and scale the art first. Brush paths stay fixed on the seal. Click Apply artwork to commit. Undo in the main toolbar restores the previous version.
- Add Head accepts flat-colour SVG paths and basic geometry. Expand strokes, text, styles, symbols, effects, masks and gradients into plain shapes before import. Complex SVGs may be rejected. Raster cleanup, trimming and pixel filters rasterise SVG artwork. Restore original SVG from Artwork to return to paths. Tracing is an approximation. The trace uses a maximum 900 px working image. Check the result before printing.
- For red stamp, black stencil, negative and three-ink treatments use Monsters & BG and the existing vinyl filter selector.
- Print run or Export → Quantities sets copy counts for the sticker gang-run PDF. Check paper, bleed, resolution and spot white first. Enter zero to skip a design. Automatic mode fills one sheet cyclically for a short series and includes every design once if the series exceeds one sheet. Exact mode leaves unused positions blank. Each colour page is immediately followed by its matching white page if enabled. High-resolution PDFs can use substantial memory.
- The complete kit includes plate_manifest.json. Quantity settings govern the gang-run PDF only. ZIPs retain one file set per design. Inspect the destination of the demonstration QR code before using the files. Palette ink estimates are approximate and do not include bitmap colours or ICC conversion.

## Compatibility

Project data extends the existing sticker fields and remains readable from v18.7. The two additional demo plates reuse Ouni and Tengu artwork. Existing saves are retained. Core Design Lab controls support the six interface languages. Some instructions, effects, preset names and status messages remain in English. Always proof printer-specific layers, fonts, trim, registration and white ink before production.


## What's new in 20.0

Select Studio, Simple or Production at the top. The original editor remains in Studio. Open Design Lab to access the following tools.

- Builder assembles a vector head with six groups of parts. Select the part to move, scale or rotate. Lock any group before using Mutate. Apply artwork replaces the current head. Use Undo to recover it.
- Vectors edits basic SVG geometry by shape, colour, stroke, transform and path data. The panel supports the same restricted flat SVG vocabulary as the uploader. It is not a general Bézier drawing application. Applying a vector edit replaces the head source and resets head position and foreground settings.
- Cuts traces a transparent head into one or more closed paths. Uploading a flat SVG silhouette replaces the trace source. It is fitted to the same square as the artwork. The cut is sampled on a 512 px grid and exported as a magenta SVG path. Inspect islands, radius and registration before converting to your cutter's named spot colour. This tool exports a standalone head. Use the ordinary Die-Cut Shape menu to cut the entire decorated seal.
- Borders includes 8 additional traditional motifs and 10 horror motifs. The inspector also offers 9 new shapes, 5 illustration treatments, and 6 extra foil previews inherited from 19.0. The foil reflection controls change spot-white settings across the project. Motion tilt needs a secure browser context, device support and permission. Use the same button to stop it.
- Mockups exports six 1800 px studio compositions. Select a transparent PNG of your figure to place it in the bag or beside the seal. The photo stays in the current preview only. These are illustrative composites. The header is taken from your actual header card.
- Releases generates 14 products. Set first, last and total to choose a numbered range. With first 3, last 5 and total 50, the output runs from 003/050 to 005/050. Numbered seals and card backs can be saved as a ZIP of PNGs. For a QR destination on the card back or certificate, include {n} in the URL for the unpadded number. No QR website or authentication service is created. Leave blank to omit it. Demo character credit follows the active title until edited.
- Preview and PNG show the first page. PDF produces the full run. The checklist and catalogue use all plates. The hide-secrets option masks Secret and One of one. Foil is simulated on promotional materials. Numbered seals use your transparent export preference. New release PDFs use raster pages at trim size. Existing press exports retain their separate bleed, cut and white options. Prototype the folding carton on ordinary paper to allow for material thickness. Pink and blue guides are printed into the template.
- ICC proof uses Little CMS locally. Upload a CMYK output profile supporting both directions. The report evaluates non-transparent sticker pixels at the selected export resolution. The preview simulates an sRGB to CMYK to sRGB round trip. Colour-shift marks use a 30-level channel difference as a visual heuristic. It does not create a CMYK PDF or validate metallic foil. The profile is discarded when you leave the panel. Limit memory use by testing one plate before a large series.

## Build and test notes

The application is static. For deployment copy index.html, styles.css and the whole js and vendor directories. The build directory includes the source entry and optional npm rebuild script for the enclosed Little CMS engine. Use sh build/rebuild-colour.sh only to rebuild that dependency. Then run python bundle.py for a new single HTML edition.

Desktop Chromium tests exercised galleries, generated vectors, mask output, mockups, new patterns, shapes, filters, serial ZIPs, PDFs, ICC conversion, project state, language changes and the bundled editor. Test fonts and production output on your own printer and RIP. Phone motion and physical cutting were not tested.


## Offline regression test

With Python Playwright and Chromium installed, run python bundle.py and then python tests/smoke.py. Set CHROMIUM to select a browser executable and ICC to a local CMYK printer profile to include TIFF checks. The script runs with browser networking disabled and creates temporary test downloads.
