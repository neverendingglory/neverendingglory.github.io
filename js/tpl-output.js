'use strict';

// The same controls serve Production and the global file menu.
const TPL_OUTPUT = `
<dialog id="pressOutput" aria-labelledby="outputTitle">
  <header><h2 id="outputTitle"></h2><button type="button" id="closeOutput">Close</button></header>
  <p id="outputScope"></p>
<section data-output-group="print"><h3>Project print settings</h3>
              <div class="flex gap-1">
                <select aria-label="Print profile" id="selPrintShopPreset1" class="flex-1 bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-1 text-[10.5px] font-mono text-sumi">
                  <option value="stickerapp">StickerApp (2mm Bleed · 2048px)</option>
                  <option value="stickermule">Sticker Mule (3000px · CutContour)</option>
                  <option value="printpac">Printpac JP (3mm Bleed · Outlines)</option>
                  <option value="graphicjp">Graphic.jp (600 DPI · CutContour)</option>
                  <option value="mpc">MakePlayingCards (3mm Bleed · 600 DPI)</option>
                </select>
                <button id="btnApplyPrintShop1" type="button" class="ink-btn-sumi px-2 py-1 text-[10px] font-semibold shrink-0">Apply</button>
              </div>
<p id="profileChanges"></p><label>Seal size                <select id="selStickerMm" class="bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1.5 font-mono text-[11px] text-oxblood font-semibold" title="Physical square seal size (updates SVG mm, choke math, 1:1 scale &amp; A4 sheets)">
                  <option value="48" selected>48×48mm (Classic)</option>
                  <option value="52">52×52mm (Big Seal)</option>
                  <option value="60">60×60mm (Jumbo)</option>
                </select>
</label>              <label class="folio-check" title="Add a #EC008C magenta CutContour vector die-line layer to exported SVGs for print RIPs">
                <input id="chkCutContourSticker" type="checkbox" class="folio-chk" />
                Include CutContour Die-Line (SVG RIP)
              </label>
              <label class="folio-check" title="Expand sticker PNG, SVG, Spot White &amp; A4 Gang-Run exports by 2mm per side for full-bleed die-cut trimming">
                <input id="chkStickerBleed" type="checkbox" class="folio-chk" />
                2mm Print Bleed on Seal Exports
              </label>
              <label class="folio-check" title="Encode layered PSDs as true 4-channel CMYK (80% GCR, 300% TAC cap, K-only black) with a dedicated Spot White channel">
                <input id="chkPsdCmyk" type="checkbox" checked class="folio-chk" />
                CMYK PSD + Spot White Channel
              </label>
                <label class="flex items-center justify-center gap-1.5 bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1.5 text-xs text-sumi cursor-pointer">
                  <input id="chkCardBleed" type="checkbox" checked class="folio-chk" />
                  3mm Bleed
                </label>
              <label class="folio-check">
                <input id="chkCardCropMarks" type="checkbox" class="folio-chk" />
                Include Corner Crop Marks (Outside Trim)
              </label>
              <label class="folio-check" title="Add 3mm print bleed to Header Card &amp; Ofuda exports; pairs with Crop Marks, CutContour &amp; Text Outlines above">
                <input id="chkPackBleed" type="checkbox" class="folio-chk" />
                3mm Bleed on Header &amp; Ofuda Exports
              </label>
</section>
<section data-output-group="white"><h3>White ink and registration</h3>
              <button type="button" id="inspectRegistration">Inspect colour, white mask and registration PDF</button>
              <label class="flex items-center gap-2 text-[11px] font-semibold text-oxblood cursor-pointer">
                <input id="chkPreviewWhiteMask" type="checkbox" class="folio-chk" />
                Live Magenta Choke Overlay on Stage
              </label>
              <div class="folio-subbox" title="Solid 100% prints opaque white under ink; Soft 30% gives a frosted metallic shimmer; Raw Foil 0% knocks out white completely.">
                <div class="flex items-center justify-between gap-1">
                  <span class="font-serif text-[10px] font-bold uppercase tracking-wider text-sumi">Underbased Layers</span>
                  <span class="font-mono text-[9px] text-sumi-muted">100% / 30% / Foil</span>
                </div>
                <div class="grid grid-cols-2 gap-1.5 text-[10.5px] text-sumi">
                  <label class="flex flex-col gap-0.5"><span>Creature Art</span><select id="chkWmArt" class="folio-field py-0.5 text-[10px]"><option value="100">Solid 100%</option><option value="30">Soft 30%</option><option value="0">Raw Foil 0%</option></select></label>
                  <label class="flex flex-col gap-0.5"><span>Main Title</span><select id="chkWmTitle" class="folio-field py-0.5 text-[10px]"><option value="100">Solid 100%</option><option value="30">Soft 30%</option><option value="0">Raw Foil 0%</option></select></label>
                  <label class="flex flex-col gap-0.5"><span>Crest &amp; Badge</span><select id="chkWmCrestBadge" class="folio-field py-0.5 text-[10px]"><option value="100">Solid 100%</option><option value="30">Soft 30%</option><option value="0">Raw Foil 0%</option></select></label>
                  <label class="flex flex-col gap-0.5"><span>Border &amp; Fill</span><select id="chkWmBorder" class="folio-field py-0.5 text-[10px]"><option value="100">Solid 100%</option><option value="30">Soft 30%</option><option value="0">Raw Foil 0%</option></select></label>
                </div>
                <div class="grid grid-cols-2 gap-1 pt-0.5">
                  <button id="btnWmAll" type="button" class="ink-btn py-0.5 text-[10px] font-mono font-semibold text-sumi" title="Solid 100% white underbase behind all printed artwork">All Solid</button>
                  <button id="btnWmSoft" type="button" class="ink-btn py-0.5 text-[10px] font-mono font-semibold text-sumi" title="Solid art &amp; title with 30% frosted white under border &amp; badge">Frosted 30%</button>
                  <button id="btnWmFoilFrame" type="button" class="ink-btn py-0.5 text-[10px] font-mono font-semibold text-brass-dark" title="Knock out Border &amp; Fill so the gold frame shines as metallic foil">Foil Frame</button>
                  <button id="btnWmArtOnly" type="button" class="ink-btn py-0.5 text-[10px] font-mono font-semibold text-oxblood" title="Solid white underbase on Creature Art only; frame, title &amp; crest shine metallic">Art Only</button>
                </div>
              </div>
              <div>
                <div class="folio-range-row"><span>Edge Choke (Shrink)</span><span id="vChokeMm" class="folio-val">0.20mm</span></div>
                <input id="sChokeMm" type="range" min="0" max="0.5" step="0.05" value="0.2" class="w-full" />
            <details class="prepress-tip">
              <summary>What are Bleed &amp; White Choke?</summary>
              <div class="prepress-tip-body">
                <svg viewBox="0 0 120 44" width="120" height="44" aria-hidden="true">
                  <rect x="4" y="4" width="48" height="36" fill="none" stroke="#c83728" stroke-width="1.5" stroke-dasharray="3 2"/>
                  <rect x="10" y="10" width="36" height="24" fill="none" stroke="currentColor" stroke-width="1.5"/>
                  <text x="28" y="25" text-anchor="middle" font-size="7" fill="currentColor">TRIM</text>
                  <rect x="68" y="6" width="44" height="32" rx="4" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="1.5"/>
                  <rect x="74" y="12" width="32" height="20" rx="2" fill="#c83728" opacity="0.3" stroke="#c83728" stroke-width="1.2" stroke-dasharray="2 2"/>
                  <text x="90" y="25" text-anchor="middle" font-size="6.5" fill="currentColor">CHOKE</text>
                </svg>
                <p><strong>2mm Bleed</strong> extends background art past the trim line so slight blade shifts never leave white edges. <strong>Edge Choke (0.15–0.25mm)</strong> shrinks the white underbase inward so white ink never peeks out around foil or coloured borders.</p>
              </div>
            </details>
              </div>
              <div class="grid grid-cols-2 gap-1.5" title="Outputs a solid black-on-clear Spot White ink silhouette choked inward so white underbase never peeks out on prism foil">
                <button id="btnExpWhiteMaskPng" type="button" class="ink-btn py-1.5 text-[11px] font-semibold text-sumi">White Mask PNG</button>
                <button id="btnExpWhiteMaskSvg" type="button" class="ink-btn py-1.5 text-[11px] font-semibold text-sumi">White Mask SVG</button>
              </div>
</section>
<section data-output-group="proof"><h3>Proof sheets · seal and card</h3>
<p>Seal</p>              <div class="grid grid-cols-3 gap-1">
                <button id="btnExpProofPdfSticker" type="button" class="ink-btn-sumi py-1.5 text-[10.5px] font-semibold">1:1 PDF</button>
                <button id="btnExpProofSheetSticker" type="button" class="ink-btn py-1.5 text-[10.5px] font-semibold text-sumi">SVG</button>
                <button id="btnPrintProofSheetSticker" type="button" class="ink-btn py-1.5 text-[10.5px] font-semibold text-sumi">Print</button>
              </div>
<p>Backing card</p>              <div class="flex gap-1.5" title="Exact millimeter layout of Card Front &amp; Back + all Stickers with hairline scissor trim marks">
                <select aria-label="Proof paper" id="selProofPaper" class="bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1.5 font-mono text-[11px] text-sumi font-semibold">
                  <option value="a4" selected>A4 (210×297mm)</option>
                  <option value="letter">US Letter (8.5×11")</option>
                </select>
                <button id="btnExpProofPdfCard" type="button" class="ink-btn-sumi flex-1 py-1.5 text-[11px] font-semibold">1:1 PDF</button>
                <button id="btnExpProofSheetCard" type="button" class="ink-btn px-2 py-1.5 text-[11px] font-semibold text-sumi">SVG</button>
                <button id="btnPrintProofSheetCard" type="button" class="ink-btn px-2 py-1.5 text-[11px] font-semibold text-sumi">Print</button>
              </div>
</section>
<section data-output-group="sheets"><h3>Series sheets</h3>
              <div class="pt-1 border-t border-brass-hair space-y-1">
                <label class="folio-check" title="Append Page 2 with the registered Spot White underbase mask + 4-corner registration marks">
                  <input id="chkGangStickerWhite" type="checkbox" checked class="folio-chk" />
                  Spot white after each colour sheet
                </label>
                <label class="folio-check" title="Append a horizontally mirrored Ura-Seal liner back sheet after each colour page for duplex printing">
                  <input id="chkGangStickerBack" type="checkbox" class="folio-chk" />
                  Mirrored ura-seal back sheet (duplex)
                </label>
                <div class="flex gap-1">
                  <select aria-label="Series sheet paper" id="selGangPaperSticker" class="bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-1 font-mono text-[10px] text-sumi">
                    <option value="a4" selected>A4</option>
                    <option value="a3">A3</option>
                    <option value="letter">Letter</option>
                  </select>
                  <button type="button" id="runSetup" class="ink-btn px-2 text-xs">Quantities</button><button id="btnExpGangStickersPdf" type="button" class="ink-btn flex-1 py-1.5 text-[11px] font-semibold text-sumi" title="Tile stickers onto a press sheet PDF with trim &amp; registration marks">Gang-Run Sheet (PDF)</button>
                </div>
              </div>
              <button id="btnExpGangStickerBacksPdf" type="button" class="ink-btn w-full py-1.5 text-[11px] font-semibold text-sumi" title="Export a standalone horizontally mirrored Ura-Seal back gang-run PDF aligned to the front seal grid">Mirrored Seal Backs Sheet (PDF)</button>
                <button id="btnExpGangCardsPdf" type="button" class="ink-btn flex-1 py-1.5 text-[11px] font-semibold text-sumi" title="Tile backing cards onto a press sheet PDF with shared crop marks">Gang-Run Sheet (Cards PDF)</button>
              <button id="btnExpGangHeaderPdf" type="button" class="ink-btn w-full py-1 text-[10.5px] font-semibold text-sumi">Gang-Run A4 Sheet (Header Cards PDF)</button>
              <button id="btnExpGangOfudaPdf" type="button" class="ink-btn w-full py-1 text-[10.5px] font-semibold text-sumi" title="Tile Ofuda strips multi-up onto A4/A3/Letter PDF with trim marks and fold ticks">Gang-Run Sheet (Ofuda Strips PDF)</button>
</section>
<section data-output-group="art"><h3>Artwork files</h3>
<label>Format <select id="outputFormat"><option>PNG</option><option>SVG</option><option>PSD</option><option>ZIP</option></select></label>
<label data-formats="PNG PSD ZIP">Seal resolution                <select id="selStickerRes" class="bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1.5 font-mono text-[11px] text-sumi font-semibold">
                  <option value="1024">1024 px</option>
                  <option value="2048" selected>2048 px (Press)</option>
                  <option value="3000">3000 px (Ultra)</option>
                </select>
</label><label data-formats="PNG PSD">Card resolution                <select id="selCardDpi" class="bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1.5 font-mono text-[11px] text-sumi font-semibold">
                  <option value="300">300 DPI (Press)</option>
                  <option value="600" selected>600 DPI (Ultra)</option>
                </select>
</label><div data-formats="PNG ZIP">              <div class="bg-washi-well border border-brass-rule rounded-[2px] p-2 space-y-1">
                <label class="flex items-center gap-2 text-xs font-semibold text-sumi cursor-pointer">
                  <input id="chkExportTransparent" type="checkbox" checked class="folio-chk" />
                  Export with Transparent Background
                </label>
                <p class="text-[10px] text-sumi-muted leading-snug">Keep checked for printing on real prism holo sticker paper — imitation holo and checkerboard are never exported.</p>
              </div>
</div>              <label class="flex items-center gap-2 text-xs text-sumi-soft cursor-pointer">
                <input id="chkExportArt" type="checkbox" checked class="folio-chk" />
                Include uploaded artwork
              </label>
<div data-formats="PNG SVG ZIP">              <label class="flex items-center gap-2 text-xs text-sumi-soft cursor-pointer">
                <input id="chkEmbedFontsSticker" type="checkbox" checked class="folio-chk" />
                Embed Active Webfonts in PNG &amp; SVG
              </label>
</div><div data-formats="SVG ZIP">              <label class="flex items-center gap-2 text-[11px] text-oxblood font-semibold cursor-pointer" title="Convert SVG text to raw vector paths (no font install needed by printer)">
                <input id="chkOutlineTextSticker" type="checkbox" class="folio-chk" />
                Convert SVG Text to Outlines
              </label>
</div><div data-formats="PNG">              <button id="btnExpStickerPng" class="ink-btn-sumi w-full py-2 text-xs font-semibold">Download Transparent PNG</button>
                <button id="btnExpStickerBackPng" type="button" class="ink-btn py-1.5 text-[11px] font-semibold text-sumi">Seal Back PNG</button>
                <button id="btnExpFrontPng" class="ink-btn-sumi py-1.5 text-xs font-semibold">Card front PNG</button>
                <button id="btnExpBackPng" class="ink-btn-sumi py-1.5 text-xs font-semibold">Card back PNG</button>
                <button id="btnExpHeaderPng" type="button" class="ink-btn-sumi py-1.5 text-[10px] font-semibold">Header PNG</button>
                <button id="btnExpOfudaPng" type="button" class="ink-btn-sumi py-1.5 text-[10px] font-semibold">Ofuda PNG</button>
                  <button id="btnDownloadCleanHead" type="button" class="ink-btn py-1.5 px-2 text-[11px] font-semibold text-sumi">
                    Save Clean PNG
                  </button>
</div><div data-formats="SVG">                <button id="btnExpStickerSvg" class="ink-btn py-2 text-xs font-semibold text-sumi">Seal · layered SVG</button>
                <button id="btnExpStickerBackSvg" type="button" class="ink-btn py-1.5 text-[11px] font-semibold text-sumi">Seal Back SVG</button>
                <button id="btnExpFrontSvg" class="ink-btn py-1.5 text-xs font-semibold text-sumi">Card front SVG (mm)</button>
                <button id="btnExpBackSvg" class="ink-btn py-1.5 text-xs font-semibold text-sumi">Card back SVG (mm)</button>
                <button id="btnExpHeaderSvg" type="button" class="ink-btn py-1.5 text-[10px] font-semibold text-sumi">Header SVG</button>
                <button id="btnExpOfudaSvg" type="button" class="ink-btn py-1.5 text-[10px] font-semibold text-sumi">Ofuda SVG</button>
</div><div data-formats="PSD">                <button id="btnExpStickerPsd" type="button" class="ink-btn py-2 text-xs font-semibold text-oxblood" title="Layered Photoshop .PSD with separate Creature Art, Border, Title, Spot White &amp; CutContour layers">Seal · layered PSD</button>
                <button id="btnExpFrontPsd" type="button" class="ink-btn py-1.5 text-xs font-semibold text-oxblood" title="Layered Photoshop .PSD (Card Front + CutContour guide at selected DPI)">Card front PSD</button>
                <button id="btnExpBackPsd" type="button" class="ink-btn py-1.5 text-xs font-semibold text-oxblood" title="Layered Photoshop .PSD (Card Back + CutContour guide at selected DPI)">Card back PSD</button>
                <button id="btnExpHeaderPsd" type="button" class="ink-btn py-1.5 text-[10px] font-semibold text-oxblood">Header PSD</button>
                <button id="btnExpOfudaPsd" type="button" class="ink-btn py-1.5 text-[10px] font-semibold text-oxblood" title="Layered Photoshop .PSD (Paper, Inscription, Vermilion Shuin &amp; CutContour/Fold guides)">Ofuda PSD</button>
</div><div data-formats="ZIP">              <button id="btnExpAllStickersZip" class="ink-btn w-full py-2 text-xs font-semibold text-brass-dark">Seal series ZIP</button>
                  <button id="btnExportHeadsZip" type="button" class="ink-btn py-1 px-2 text-[10px] font-semibold text-sumi">
                    Cleaned Artwork (.ZIP)
                  </button>
                  <details class="pressFine">
                    <summary>Header colourways</summary>
                    <label for="hcBatchColorways">Colourway tags, separated by commas</label>
                    <input id="hcBatchColorways" type="text" class="folio-field" value="1ST COLOR, GID, MARBLE, CHASE" />
                    <button id="btnExpBatchColorwaysZip" type="button" class="ink-btn-oxblood w-full py-2 text-xs font-semibold">Download headers (PNG + SVG ZIP)</button>
                  </details>
</div></section>
<section data-output-group="ready"><h3>Print-ready files</h3>
              <button id="btnExpCardPdf" type="button" class="ink-btn-oxblood w-full py-1.5 text-xs font-semibold">2-Page Print PDF (Front + Back)</button>
                <button id="btnExpHeaderPdf" type="button" class="ink-btn py-1.5 text-[10px] font-semibold text-oxblood">Header PDF</button>
                <button id="btnExpOfudaPdf" type="button" class="ink-btn py-1.5 text-[10px] font-semibold text-oxblood">Ofuda PDF</button>
<button type="button" id="openProductionSettings">Edit print settings in Production</button></section>
<section data-output-group="promo"><h3>Promotional files</h3>
<div id="promoFormats"></div>              <button id="btnExpPromoMockup" type="button" class="ink-btn w-full py-1.5 text-xs font-semibold text-oxblood" title="Export a 1200×1200 social/promo mockup with your chosen foil stock &amp; drop shadow">Single Seal Mockup PNG</button>
              <div class="flex items-center gap-1.5">
                <select id="selPromoView" class="flex-1 bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-1 font-mono text-[10px] text-sumi" title="Choose whether the animated shimmer loop shows just the sticker, the card front with sticker, or the full kit">
                  <option value="0">Loop: Seal Only</option>
                  <option value="1">Loop: Card + Seal</option>
                  <option value="2">Loop: Full Kit</option>
                  <option value="3">Loop: Front ↔ Back Flip</option>
                  <option value="4">Loop: Pack Reveal</option>
                </select>
                <label class="flex items-center gap-1 text-[10px] text-sumi cursor-pointer shrink-0 bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-1">
                  <input id="chkVideoTilt" type="checkbox" checked class="folio-chk" />
                  Tilt
                </label>
              </div>
              <div class="flex items-center gap-1.5">
                <button id="btnExpPromoVideo" type="button" class="ink-btn-sumi flex-1 py-1.5 text-[10.5px] font-semibold" title="Record a 3-second looping WebM foil shimmer video">3s WebM</button>
                <button id="btnExpPromoGif" type="button" class="ink-btn flex-1 py-1.5 text-[10.5px] font-semibold text-oxblood" title="Export a pure-JS looping animated GIF (works on iPhone, Reddit, Discord &amp; LINE)">Looping GIF</button>
              </div>
              <div class="pt-1 border-t border-brass-hair space-y-1.5">
                <div class="flex items-center gap-1.5">
                  <select id="selLineupAspect" class="bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-1 font-mono text-[10.5px] text-sumi">
                    <option value="4:5" selected>4:5 (IG 1080×1350)</option>
                    <option value="16:9">16:9 (Wide 1920×1080)</option>
                  </select>
                  <label class="flex items-center gap-1 text-[10.5px] text-sumi cursor-pointer">
                    <input id="chkLineupCard" type="checkbox" checked class="folio-chk" />
                    + Card
                  </label>
                </div>
                <button id="btnExpSeriesLineup" type="button" class="ink-btn w-full py-1.5 text-[11px] font-semibold text-sumi">Full Series Lineup PNG</button>
              </div>
</section>
<section data-output-group="kit"><h3>Series release</h3>
<p>Seal PNGs, SVGs and white masks, backing card fronts and backs, 1:1 proof sheets, header, Ofuda and print specifications. Check the project in Production before sending files to print.</p>              <label class="folio-check">
                <input id="chkKitPerCard1" type="checkbox" class="folio-chk" />
                Export Matched Card Front/Back per Seal
              </label>
              <button id="btnExpReleaseKit1" class="ink-btn-oxblood w-full py-2 text-xs font-semibold tracking-wide" title="Bundles all seals (PNG + SVG + White Underbase Masks) + 63×88mm Card Front &amp; Back (Bleed PNG + mm SVG) + 1:1 Proof Sheet + print_specs.txt">Download Complete Release Kit (.ZIP)</button>
</section>
</dialog>
              <button hidden id="btnPreflightCheck1" type="button" class="ink-btn w-full py-1.5 text-xs font-semibold text-brass-dark">Run Pre-Flight Print Check</button>
              <label class="flex items-center gap-2 text-xs font-medium text-brass-dark cursor-pointer pt-1 border-t border-brass-hair">
                <input id="sGuides" type="checkbox" class="folio-chk" />
                <span id="lblStickerGuides">Trim and safe guides</span>
              </label>
`;
