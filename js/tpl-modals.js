'use strict';

// workbench modals markup + synchronous template mounter
const TPL_MODALS = `
  <!-- HEAD ART CLEANUP & HAIR TOUCH-UP EDITOR MODAL -->
  <dialog id="artEditorModal" role="dialog" aria-modal="true" aria-label="Artwork Touch-Up Editor" class="hidden folio-modal">
    <div class="washi-texture border-2 border-sumi shadow-[6px_6px_0_rgba(29,27,24,0.35)] rounded-[2px] w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
      <div class="px-4 py-2.5 double-rule-b flex flex-wrap items-center justify-between gap-2 bg-washi-sheet">
        <div>
          <div class="modal-title-row69"><span class="studio-dialog-seal" aria-hidden="true">修</span><h2 class="font-serif text-base font-bold text-sumi tracking-wide">Artwork Touch-Up &amp; Masking Desk</h2></div>
          <p class="text-[11px] text-sumi-muted">Scroll to <strong class="text-sumi">Zoom</strong>, hold <strong class="text-sumi">Space + Drag</strong> to pan, use <strong class="text-oxblood">Lasso / Magic Wand</strong> to clear regions, or <strong class="text-brass-dark">Eyedropper / Brush</strong> to patch details.</p>
        </div>
        <button id="btnCloseArtEditor" class="ink-btn px-3 py-1 text-xs font-semibold">Cancel</button>
      </div>

      <!-- Toolbar -->
      <div class="px-4 py-2 border-b border-brass-rule bg-washi-ground flex flex-wrap items-center gap-2 text-xs">
        <div class="flex items-center gap-1 bg-washi-well p-1 rounded-[2px] border border-brass-rule">
          <button data-tool="brush" class="ed-tool px-2.5 py-1 rounded-[1px] font-semibold bg-sumi text-washi-sheet">Paint</button>
          <button data-tool="eraser" class="ed-tool px-2.5 py-1 rounded-[1px] font-medium text-sumi-soft hover:text-sumi">Eraser</button>
          <button data-tool="restore" class="ed-tool px-2.5 py-1 rounded-[1px] font-medium text-sumi-soft hover:text-sumi" title="Brush pixels back from the original uncleaned upload">Restore</button>
          <button data-tool="lasso" class="ed-tool px-2.5 py-1 rounded-[1px] font-medium text-sumi-soft hover:text-sumi" title="Freehand drag around any unwanted region to erase inside the polygon">Lasso</button>
          <button data-tool="wand" class="ed-tool px-2.5 py-1 rounded-[1px] font-medium text-sumi-soft hover:text-sumi" title="Click any trapped background pocket to flood-erase it">Magic Wand</button>
          <button data-tool="eyedropper" class="ed-tool px-2.5 py-1 rounded-[1px] font-medium text-sumi-soft hover:text-sumi">Eyedropper</button>
        </div>
        <label class="flex items-center gap-1.5 bg-washi-sheet border border-brass-rule rounded-[2px] px-2 py-1">
          <span class="text-[11px] text-sumi-soft">Ink</span>
          <input id="edColor" type="color" value="#ffd41f" class="w-5 h-5" />
        </label>
        <div id="edSizeWrap" class="flex items-center gap-1.5 bg-washi-sheet border border-brass-rule rounded-[2px] px-2.5 py-1">
          <span class="text-[11px] text-sumi-soft">Size</span>
          <input id="edSize" type="range" min="2" max="70" value="18" class="w-20" />
          <span id="vEdSize" class="font-mono text-[11px] font-semibold text-oxblood w-6">18</span>
        </div>
        <div id="edWandWrap" class="hidden flex items-center gap-1.5 bg-washi-sheet border border-brass-rule rounded-[2px] px-2.5 py-1">
          <span class="text-[11px] text-sumi-soft">Tol</span>
          <label><input type="checkbox" id="edAll23"> All matches</label>
          <input id="edWandTol" type="range" min="5" max="95" value="34" class="w-20" />
          <span id="vEdWandTol" class="font-mono text-[11px] font-semibold text-oxblood w-6">34</span>
        </div>
        <div class="flex items-center gap-1 bg-washi-sheet px-1.5 py-0.5 rounded-[2px] border border-brass-rule text-[11px]">
          <button id="btnEdZoomOut" type="button" class="px-1.5 py-0.5 hover:bg-washi-well font-mono font-semibold" title="Zoom Out">−</button>
          <span id="edZoomLabel" class="font-mono text-oxblood font-semibold w-10 text-center">Fit</span>
          <button id="btnEdZoomIn" type="button" class="px-1.5 py-0.5 hover:bg-washi-well font-mono font-semibold" title="Zoom In">+</button>
          <button id="btnEdZoomFit" type="button" class="px-1.5 py-0.5 bg-washi-well hover:bg-brass-wash border border-brass-hair text-[10px] font-mono uppercase">Fit</button>
          <button id="btnEdZoom100" type="button" class="px-1.5 py-0.5 bg-washi-well hover:bg-brass-wash border border-brass-hair text-[10px] font-mono" title="Actual 100% pixel zoom">100%</button>
        </div>
        <button id="btnEdSoftBrush" type="button" class="ink-btn px-2 py-1 text-[10.5px] font-mono font-semibold text-sumi" title="Toggle soft feathered brush &amp; eraser edge">Hard Edge</button>
        <select id="matte23" class="ink-btn px-2 py-1" aria-label="Inspect edges against">
          <option value="">Checker</option><option value="#ffffff">Paper</option><option value="#111111">Black</option><option value="#00ff82">Green</option><option value="#ff33bc">Pink</option></select>
        <button id="btnEdToggleChecker" type="button" class="ink-btn px-2 py-1 text-[10.5px] font-mono font-semibold text-sumi" title="Toggle dark checkerboard to spot faint white halos">Dark BG</button>
        <div class="flex items-center gap-1.5 ml-auto">
          <button id="btnEdCompareOrig" type="button" class="ink-btn px-2.5 py-1 font-semibold text-brass-dark select-none" title="Press and hold to view the uncleaned original image">Hold: Original</button>
          <button id="btnEdRedo" class="ink-btn px-2 py-1 font-semibold">Redo</button>
          <button id="btnEdUndo" class="ink-btn px-2.5 py-1 font-semibold">Undo</button>
          <button id="btnEdReset" class="ink-btn px-2.5 py-1 text-oxblood border-oxblood/50 hover:bg-oxblood-wash font-semibold">Reset Edits</button>
        </div>
      </div>

      <!-- Canvas Area -->
      <div id="edCanvasViewport" class="flex-1 overflow-auto flex p-4 workbench-desk relative">
        <div class="m-auto">
          <canvas id="artEditorCanvas" class="block rounded-[2px] stage-checker border-2 border-brass cursor-crosshair touch-none shadow-[3px_3px_0_rgba(29,27,24,0.16)]"></canvas>
        </div>
        <div id="edBrushCursor" aria-hidden="true"></div>
      </div>

      <!-- Footer -->
      <div class="px-4 py-2.5 double-rule-t bg-washi-sheet flex flex-wrap items-center justify-between gap-2">
        <button id="btnEdDownload" class="ink-btn px-3 py-1.5 text-xs font-semibold">Download Edited PNG</button>
        <button id="btnEdApply" class="ink-btn-oxblood px-4 py-1.5 text-xs font-semibold tracking-wide">Apply Changes to Card</button>
      </div>
    </div>
  </dialog>

  <!-- PRE-FLIGHT PRINT CHECK MODAL -->
  <dialog id="preflightModal" role="dialog" aria-modal="true" aria-label="Project preflight" class="hidden folio-modal">
    <div class="washi-texture border-2 border-sumi shadow-[6px_6px_0_rgba(29,27,24,0.35)] rounded-[2px] w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden">
      <div class="px-4 py-2.5 double-rule-b flex items-center justify-between bg-washi-sheet">
        <div>
          <div class="modal-title-row69"><span class="studio-dialog-seal" aria-hidden="true">検</span><h2 class="font-serif text-base font-bold text-sumi tracking-wide">Project preflight</h2></div>
          <p class="font-mono text-[10px] text-sumi-muted">Review seal spacing, backing cards, QR codes and print settings.</p>
        </div>
        <button id="btnClosePreflight" type="button" class="ink-btn px-2.5 py-1 text-xs font-semibold">Close</button>
      </div>
      <div id="preflightScoreCard" class="preflight-score-card">
        <div class="preflight-score-top">
          <div class="preflight-score-badge"><span id="preflightScoreVal">100</span><small>/100</small></div>
          <div class="preflight-score-meta">
            <strong id="preflightScoreGrade">Print Ready</strong>
            <div class="preflight-score-bar"><div id="preflightScoreFill"></div></div>
          </div>
          <details id="preflightBleedGuide" class="preflight-bleed-guide">
            <summary>Bleed &amp; Safe Area</summary>
            <div class="preflight-bleed-body">
              <svg viewBox="0 0 180 76" width="180" height="76" aria-hidden="true">
                <rect x="6" y="6" width="168" height="64" fill="none" stroke="#c83728" stroke-width="1.5" stroke-dasharray="4 2"/>
                <rect x="16" y="14" width="148" height="48" fill="none" stroke="currentColor" stroke-width="1.6"/>
                <rect x="26" y="22" width="128" height="32" fill="none" stroke="#1e7b5f" stroke-width="1.2" stroke-dasharray="3 2"/>
                <text x="90" y="36" text-anchor="middle" font-size="8" font-weight="700" fill="currentColor">SAFE TEXT ZONE</text>
                <text x="90" y="47" text-anchor="middle" font-size="6.5" fill="currentColor">Keep titles ≥ 2.2mm tall</text>
                <text x="12" y="74" font-size="6.5" fill="#c83728">Red: +2/3mm Bleed</text>
                <text x="168" y="74" text-anchor="end" font-size="6.5" fill="currentColor">Solid: Trim Cut</text>
              </svg>
              <p><strong>Bleed</strong> extends background art past the trim line. <strong>Trim</strong> is the final cut edge (48mm seal / 63×88mm card). Keep important lettering inside the green <strong>Safe Zone</strong>.</p>
              <button type="button" id="btnPreflightPrintGuide41" class="ink-btn preflight-edu-launch41">Interactive Print Guide (10 topics) →</button>
            </div>
          </details>
        </div>
      </div>
      <div id="preflightReviewToolbar"><select id="selPreflightFilter" aria-label="Filter checks"></select><button type="button" id="btnPreflightFixAllSafe" hidden>Fix all safe</button><button type="button" id="btnPreflightFixes" hidden></button><button id="btnSavePreflightReport" type="button">Save report</button><button id="btnSavePreflightJson" type="button">JSON</button><button id="btnSavePreflightSpec" type="button">Spec Sheet</button></div>
      <div id="preflightBatchBar" hidden>
        <label><input type="checkbox" id="chkBatchMoveHeads"> <span></span></label>
        <button type="button" id="btnBatchSelectAll"></button>
        <button type="button" id="btnBatchApplyFixes" disabled></button>
      </div>
      <div id="preflightResults" class="flex-1 overflow-y-auto p-3 space-y-2 text-xs"></div>
      <div class="px-4 py-2.5 double-rule-t bg-washi-sheet flex items-center justify-between gap-2">
        <span id="preflightSummary" class="font-mono text-[11px] font-semibold text-sumi"></span>
        <button id="btnPreflightProceed" type="button" class="ink-btn-oxblood px-3.5 py-1.5 text-xs font-semibold">Export Release Kit (.ZIP)</button>
      </div>
    </div>
  </dialog>

  <!-- BATCH TEXT / CSV SERIES IMPORTER MODAL -->
  <dialog id="batchImportModal" role="dialog" aria-modal="true" aria-label="Batch Series Plate Importer" class="hidden folio-modal">
    <div class="washi-texture border-2 border-sumi shadow-[6px_6px_0_rgba(29,27,24,0.35)] rounded-[2px] w-full max-w-lg flex flex-col overflow-hidden">
      <div class="px-4 py-2.5 double-rule-b flex items-center justify-between bg-washi-sheet">
        <div>
          <div class="modal-title-row69"><span class="studio-dialog-seal" aria-hidden="true">一</span><h2 class="font-serif text-base font-bold text-sumi tracking-wide">Batch Series Plate Importer</h2></div>
          <p class="font-mono text-[10px] text-sumi-muted">One plate per line: <code class="text-oxblood">No, Title, #Hex, Kanji/JP, Ura-Seal Bio</code></p>
        </div>
        <button id="btnCloseBatchModal" type="button" class="ink-btn px-2.5 py-1 text-xs font-semibold">Cancel</button>
      </div>
      <div class="p-3 space-y-2">
        <textarea id="txtBatchCsv" rows="7" class="w-full bg-washi-sheet border border-brass-rule rounded-[2px] p-2 font-mono text-xs text-sumi focus:outline-none focus:border-oxblood" placeholder="01 | WANYUDO | #E01B24 | 輪入道 | Flaming ox-cart spirit roaming Kyoto streets.&#10;02 | TENGU | #C92C24 | 天狗 | Mountain trickster bearing the tokin cap.&#10;03 | KITSUNE | #DFB064 | 狐 | Nine-tailed shrine guardian of the torii gate."></textarea>
        <label class="flex items-center gap-2 text-xs text-sumi cursor-pointer">
          <input id="chkBatchReplace" type="checkbox" class="folio-chk" />
          Replace existing series (uncheck to append)
        </label>
      </div>
      <div class="px-4 py-2.5 double-rule-t bg-washi-sheet flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-1.5">
          <button id="btnBatchSample" type="button" class="ink-btn px-2.5 py-1.5 text-xs font-semibold text-sumi">Load 5-Yōkai Sample</button>
          <button id="btnBatchExport" type="button" class="ink-btn px-2.5 py-1.5 text-xs font-semibold text-sumi" title="Export current plates to 5-column pipe-separated CSV for spreadsheet editing">Export Series CSV</button>
        </div>
        <button id="btnRunBatchImport" type="button" class="ink-btn-oxblood px-4 py-1.5 text-xs font-semibold">Import Plates</button>
      </div>
    </div>
  </dialog>

  <!-- KEYBOARD & WORKBENCH SHORTCUTS MODAL -->
  <dialog id="shortcutsModal" role="dialog" aria-modal="true" aria-label="Workbench Shortcuts" class="hidden folio-modal">
    <div class="washi-texture border-2 border-sumi shadow-[6px_6px_0_rgba(29,27,24,0.35)] rounded-[2px] w-full max-w-lg max-h-[86vh] flex flex-col overflow-hidden">
      <div class="px-4 py-2.5 double-rule-b flex items-center justify-between gap-2 bg-washi-sheet">
        <div class="flex items-center gap-2">
          <span class="studio-dialog-seal" aria-hidden="true">鍵</span>
          <h2 class="font-serif text-base font-bold text-sumi tracking-wide">Workbench Shortcuts</h2>
        </div>
        <div class="flex items-center gap-1.5">
          <button id="btnResetShortcuts41" type="button" class="ink-btn px-2 py-1 text-[11px] font-semibold">Reset Defaults</button>
          <button id="btnCloseShortcuts" type="button" class="ink-btn px-2.5 py-1 text-xs font-semibold">Close</button>
        </div>
      </div>
      <div class="flex-1 overflow-y-auto p-3.5 space-y-2.5 text-xs text-sumi">
        <p id="shortcutsStatus41" class="font-mono text-[10.5px] text-sumi-muted">Click any keycap below to customise your single-key workbench shortcut. Saved locally in this browser.</p>
        <div id="customShortcutsGrid41" class="shortcuts-custom-grid41"></div>
        <div class="pt-2 border-t border-brass-rule space-y-1.5">
          <div class="flex justify-between border-b border-brass-hair pb-1"><span>Search commands</span><span class="font-mono text-oxblood">Ctrl / Cmd + K</span></div>
          <div class="flex justify-between border-b border-brass-hair pb-1"><span>Undo / Redo</span><span class="font-mono text-oxblood">Ctrl+Z / Ctrl+Y</span></div>
          <div class="flex justify-between border-b border-brass-hair pb-1"><span>Paste Artwork from Clipboard</span><span class="font-mono text-oxblood">Ctrl / Cmd + V</span></div>
          <div class="flex justify-between border-b border-brass-hair pb-1"><span>Jump to Series Plate 1–9</span><span class="font-mono text-oxblood">Keys 1 – 9</span></div>
          <div class="flex justify-between border-b border-brass-hair pb-1"><span>Nudge Artwork (1px / 10px)</span><span class="font-mono text-oxblood">Arrows / Shift+Arrows</span></div>
          <div class="flex justify-between border-b border-brass-hair pb-1"><span>Zoom Stage / Scale Artwork</span><span class="font-mono text-oxblood">Ctrl+Wheel / Shift+Wheel</span></div>
          <div class="flex justify-between border-b border-brass-hair pb-1"><span>Reset Slider / Fit Empty Desk</span><span class="font-mono text-oxblood">Double-Click</span></div>
          <div class="flex justify-between border-b border-brass-hair pb-1"><span>Move Title, Crest &amp; Badge / Right-Click Menu</span><span class="font-mono text-oxblood">Drag / Right-Click</span></div>
          <div class="flex justify-between border-b border-brass-hair pb-1"><span>Touch-Up: Zoom / Pan / Brush Size</span><span class="font-mono text-oxblood">Wheel / Space / [ ]</span></div>
          <div class="flex justify-between"><span>Close Active Modal / Toggle This Sheet</span><span class="font-mono text-oxblood">Esc / ?</span></div>
        </div>
      </div>
    </div>
  </dialog>

  <!-- MULTI-PROJECT WORKSPACE SWITCHER MODAL (IndexedDB) -->
  <!-- INTERNAL DIAGNOSTICS & ERROR-REPORTING MODAL (v40.62) -->
  <dialog id="diagnosticsModal" role="dialog" aria-modal="true" aria-label="Studio Diagnostics" class="hidden folio-modal">
    <div class="washi-texture border-2 border-sumi shadow-[6px_6px_0_rgba(29,27,24,0.35)] rounded-[2px] w-full max-w-lg max-h-[84vh] flex flex-col overflow-hidden">
      <div class="px-4 py-2.5 double-rule-b flex items-center justify-between bg-washi-sheet">
        <div>
          <div class="modal-title-row69"><span class="studio-dialog-seal" aria-hidden="true">診</span><h2 class="font-serif text-base font-bold text-sumi tracking-wide">Studio Diagnostics · 診断パネル</h2></div>
          <p class="font-mono text-[10px] text-sumi-muted">Offline performance, memory, and runtime health report.</p>
        </div>
        <button id="btnCloseDiagnostics" type="button" class="ink-btn px-2.5 py-1 text-xs font-semibold">Close</button>
      </div>
      <div id="diagnosticsBody" class="flex-1 overflow-y-auto p-3 space-y-2 text-xs font-mono"></div>
      <div class="px-4 py-2.5 double-rule-t bg-washi-sheet flex items-center justify-between gap-2">
        <span class="font-mono text-[10px] text-sumi-muted">Zero telemetry — stays 100% on your device.</span>
        <div class="flex items-center gap-1.5">
          <button id="btnResetDiagnosticsPerf" type="button" class="ink-btn px-2.5 py-1 text-xs font-semibold">Reset Counters</button>
          <button id="btnCopyDiagnostics" type="button" class="ink-btn-oxblood px-3 py-1 text-xs font-semibold">Copy Report</button>
        </div>
      </div>
    </div>
  </dialog>

  <!-- 1:1 PHYSICAL SCREEN CALIBRATION MODAL (v40.60) -->
  <dialog id="calibrateModal" role="dialog" aria-modal="true" aria-label="1:1 Screen Calibration" class="hidden folio-modal">
    <div class="washi-texture border-2 border-sumi shadow-[6px_6px_0_rgba(29,27,24,0.35)] rounded-[2px] w-full max-w-md flex flex-col overflow-hidden">
      <div class="px-4 py-2.5 double-rule-b flex items-center justify-between bg-washi-sheet">
        <div>
          <div class="modal-title-row69"><span class="studio-dialog-seal" aria-hidden="true">寸</span><h2 class="font-serif text-base font-bold text-sumi tracking-wide">1:1 Screen Calibration · 実寸補正</h2></div>
          <p class="font-mono text-[10px] text-sumi-muted">Hold a standard credit/ID card (85.6 mm) against the box below.</p>
        </div>
        <button id="btnCloseCalibrate" type="button" class="ink-btn px-2.5 py-1 text-xs font-semibold">Close</button>
      </div>
      <div class="p-4 space-y-3 bg-washi-ground/70">
        <div class="cal-card-stage">
          <div id="calCardPreview" class="cal-card-box">
            <strong>85.6 × 54.0 mm</strong>
            <span>ISO/IEC 7810 ID-1 Card</span>
          </div>
          <div id="calSealPreview" class="cal-seal-box">
            <strong id="lblCalSealMm">48 × 48 mm</strong>
            <span>Prism Seal</span>
          </div>
        </div>
        <div>
          <div class="folio-range-row text-xs">
            <span>Effective Screen DPI</span>
            <span id="vCalDpi" class="folio-val font-mono">96 DPI</span>
          </div>
          <input id="rngCalDpi" type="range" min="64" max="168" step="1" value="96" class="w-full" />
        </div>
        <div class="flex items-center justify-between gap-2 pt-1">
          <button id="btnResetCalDpi" type="button" class="ink-btn px-2.5 py-1 text-xs font-semibold">Reset (96 DPI)</button>
          <button id="btnSaveCalDpi" type="button" class="ink-btn-oxblood px-3 py-1 text-xs font-semibold">Save &amp; Apply 1:1</button>
        </div>
      </div>
    </div>
  </dialog>

  <!-- VISUAL START SCREEN LAUNCHER (v40.46) -->
  <dialog id="startScreenModal" role="dialog" aria-modal="true" aria-label="Start Screen" class="hidden folio-modal">
    <div class="washi-texture border-2 border-sumi shadow-[6px_6px_0_rgba(29,27,24,0.35)] rounded-[2px] w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
      <div class="px-4 py-3 double-rule-b flex items-center justify-between gap-2 bg-washi-sheet">
        <div>
          <div class="modal-title-row69"><span class="studio-dialog-seal" aria-hidden="true">始</span><h2 class="font-serif text-base font-bold text-sumi tracking-wide">What are you making? · 制作メニュー</h2></div>
          <p class="text-[11px] text-sumi-muted">Choose a print format to jump straight to the right workspace and tools.</p>
        </div>
        <div class="flex items-center gap-1.5"><button id="btnStartScreenTour" type="button" class="ink-btn px-2.5 py-1 text-xs font-semibold text-oxblood">Quick Tour…</button><button id="btnCloseStartScreen" type="button" class="ink-btn px-2.5 py-1 text-xs font-semibold">Close</button></div>
      </div>
      <div class="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3 start-screen-grid">
        <button type="button" data-start-target="sticker" class="start-card">
          <span class="start-card-illu" aria-hidden="true">
            <svg viewBox="0 0 64 64" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="8" y="8" width="48" height="48" rx="3"/>
              <rect x="13" y="13" width="38" height="38" stroke-dasharray="3 2"/>
              <circle cx="32" cy="34" r="11"/>
              <path d="M22 20h20" stroke-width="2.5"/>
            </svg>
          </span>
          <span class="start-card-body">
            <strong>48×48 Prism Seal</strong>
            <small>48 / 52 / 60 mm · Foil &amp; Uragaki Back</small>
            <span>Single collectible jisaku seal with holographic stock, Cutler border, and ura-seal liner back.</span>
          </span>
        </button>
        <button type="button" data-start-target="kit" class="start-card">
          <span class="start-card-illu" aria-hidden="true">
            <svg viewBox="0 0 64 64" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="14" y="6" width="36" height="52" rx="2"/>
              <rect x="20" y="14" width="24" height="24"/>
              <path d="M20 45h24M20 50h16"/>
            </svg>
          </span>
          <span class="start-card-body">
            <strong>Full Kit (Seal + Card)</strong>
            <small>63×88 mm Backing Card + 48 mm Seal</small>
            <span>Matched trading-card mount with front/back layout, QR code, and print-ready bleed.</span>
          </span>
        </button>
        <button type="button" data-start-target="header" class="start-card">
          <span class="start-card-illu" aria-hidden="true">
            <svg viewBox="0 0 64 64" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="8" y="10" width="48" height="20" rx="2"/>
              <circle cx="32" cy="18" r="3"/>
              <path d="M12 30v24h40V30" stroke-dasharray="3 2"/>
              <path d="M20 26h6M38 26h6" stroke-width="2.5"/>
            </svg>
          </span>
          <span class="start-card-body">
            <strong>Sofubi Bag Header</strong>
            <small>Folded Header Card · Staples &amp; Punch</small>
            <span>Open Header Studio to size a folded bag topper with Euro-slot/round hole and bag preview.</span>
          </span>
        </button>
        <button type="button" data-start-target="ofuda" class="start-card">
          <span class="start-card-illu" aria-hidden="true">
            <svg viewBox="0 0 64 64" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="20" y="6" width="24" height="52" rx="1.5"/>
              <rect x="24" y="10" width="16" height="44" stroke-dasharray="2 2"/>
              <path d="M32 18v20"/>
              <rect x="27" y="42" width="10" height="10" stroke-width="2"/>
            </svg>
          </span>
          <span class="start-card-body">
            <strong>Ofuda &amp; Senjafuda Strip</strong>
            <small>25×90 to 48×144 mm · Shuin &amp; Box Fold</small>
            <span>Vertical yōkai sealing talisman or Edo collector slip with weathered shuin stamp &amp; box-lid fold guide.</span>
          </span>
        </button>
        <button type="button" data-start-target="projects" class="start-card">
          <span class="start-card-illu" aria-hidden="true">
            <svg viewBox="0 0 64 64" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M8 18h18l5 6h25v28H8z"/>
              <path d="M16 34h32M16 42h20"/>
            </svg>
          </span>
          <span class="start-card-body">
            <strong>Saved Projects &amp; Brands</strong>
            <small>IndexedDB Library · Brand Profiles</small>
            <span>Resume a saved toy line, switch brand profiles, or import a portable JSON kit.</span>
          </span>
        </button>
      </div>
    </div>
  </dialog>

  <!-- 4-STEP SKIPPABLE QUICK TOUR (v40.47) -->
  <div id="quickTourOverlay" class="hidden" role="dialog" aria-modal="false" aria-labelledby="quickTourTitle">
    <div id="quickTourCard">
      <div class="tour-head">
        <span id="quickTourStep" class="tour-step-badge">1 / 4</span>
        <strong id="quickTourTitle">Workspaces</strong>
        <button id="btnTourSkip" type="button" class="tour-skip-btn" title="Skip walkthrough (Esc)">Skip</button>
      </div>
      <p id="quickTourBody"></p>
      <div class="tour-foot">
        <button id="btnTourPrev" type="button" class="ink-btn px-2.5 py-1 text-xs font-semibold">Back</button>
        <button id="btnTourNext" type="button" class="ink-btn-oxblood px-3 py-1 text-xs font-semibold">Next →</button>
      </div>
    </div>
  </div>

  <dialog id="projectsModal" role="dialog" aria-modal="true" aria-labelledby="projectArchiveTitle" class="hidden folio-modal">
    <div class="washi-texture border-2 border-sumi shadow-[6px_6px_0_rgba(29,27,24,0.35)] rounded-[2px] w-full max-w-2xl max-h-[86vh] flex flex-col overflow-hidden">
      <div class="px-4 py-2.5 double-rule-b flex items-center justify-between bg-washi-sheet">
        <div>
          <div class="modal-title-row69"><span class="studio-dialog-seal" aria-hidden="true">蔵</span><h2 id="projectArchiveTitle" class="font-serif text-base font-bold text-sumi tracking-wide">My projects</h2></div>
          <p class="font-mono text-[10px] text-sumi-muted">Projects are saved in this browser. Download a JSON copy to keep a backup.</p>
        </div>
        <div class="flex items-center gap-1.5">
          <button id="btnOpenProjectSnapshots" type="button" class="ink-btn px-2 py-1 text-[11px] font-semibold text-brass-dark" title="Restore an earlier autosaved snapshot">Snapshots</button>
          <button id="btnCloseProjects" type="button" class="ink-btn px-2.5 py-1 text-xs font-semibold">Close</button>
        </div>
      </div>
      <div id="projectModalTabs" class="project-modal-tabs">
        <button type="button" data-ptab="projects" aria-pressed="true">Projects</button>
        <button type="button" data-ptab="brands" aria-pressed="false">Branding Profiles</button>
        <button type="button" data-ptab="portable" aria-pressed="false">Portable Styles</button>
        <button type="button" data-ptab="wall" aria-pressed="false">Collection Wall</button>
      </div>
      <div id="projectPaneList" class="flex-1 flex flex-col min-h-0">
        <div class="proj-lib-header72 p-3 border-b border-brass-rule bg-washi-ground/70 space-y-2">
          <div class="flex gap-1.5">
            <input id="inpNewProjectName" type="text" maxlength="40" placeholder="Project name (e.g. Kaiju Wave 1)" class="flex-1 bg-washi-sheet border border-brass-rule rounded-[2px] px-2.5 py-1.5 text-xs text-sumi focus:outline-none focus:border-oxblood" />
            <button id="btnSaveProjectAs" type="button" class="ink-btn-oxblood px-3 py-1.5 text-[11px] font-semibold shrink-0">Save to Browser</button>
            <button id="btnCreateBlankProject" type="button" class="ink-btn px-2.5 py-1.5 text-[11px] font-semibold text-sumi shrink-0">+ New Blank</button>
          </div>
          <div id="projectStorageSplit72" class="proj-storage-split72">
            <div class="proj-storage-card72 proj-storage-browser72">
              <div class="proj-storage-head72">
                <span class="proj-storage-badge72 is-browser" id="lblBrowserStoreBadge72">Browser Archive</span>
                <span id="lblStorageQuota" class="font-mono text-[9.5px] px-1.5 py-0.5 rounded-[2px] border border-brass-hair bg-washi-sheet text-sumi-muted shrink-0" title="Estimated local browser storage used by saved projects and artwork"></span>
              </div>
              <span id="lblActiveProjectStatus" class="font-mono text-[10.5px] text-sumi-muted truncate">Session: Unsaved Draft (autosaved)</span>
              <small id="lblBrowserStoreNote72" class="proj-storage-note72">Saved locally in this browser (IndexedDB). Instant switching, stays on this device.</small>
            </div>
            <div class="proj-storage-card72 proj-storage-json72">
              <div class="proj-storage-head72">
                <span class="proj-storage-badge72 is-json" id="lblJsonStoreBadge72">JSON File Backup</span>
                <div class="proj-json-actions72">
                  <button type="button" id="btnProjDownloadJson72" class="ink-btn px-2 py-0.5 text-[10.5px] font-semibold" title="Download current project as a portable .json file">Download .JSON</button>
                  <button type="button" id="btnProjImportJson72" class="ink-btn px-2 py-0.5 text-[10.5px] font-semibold" title="Open a .json project file from your device">Open .JSON…</button>
                </div>
              </div>
              <small id="lblJsonStoreNote72" class="proj-storage-note72">Standalone .json files saved to your disk for archival backups or moving between computers.</small>
            </div>
          </div>
          <div id="projectTemplatesBar" class="proj-tpl-bar">
            <span class="proj-tpl-lbl" id="lblStarterTemplates72">Starter templates</span>
            <button type="button" data-ptpl="single" class="ink-btn px-2 py-0.5 text-[10px] font-semibold">Single Seal + Card</button>
            <button type="button" data-ptpl="wave" class="ink-btn px-2 py-0.5 text-[10px] font-semibold">5-Seal Wave</button>
            <button type="button" data-ptpl="header" class="ink-btn px-2 py-0.5 text-[10px] font-semibold">Bag Header + Ofuda</button>
            <button type="button" id="btnCloneColourwayCurrent" class="ink-btn px-2 py-0.5 text-[10px] font-semibold text-oxblood" title="Duplicate current release as a new sofubi colourway">+ New Colourway</button>
          </div>
        </div>
        <div id="projectFolderBar" class="project-folder-bar"></div>
        <div id="projectLibraryToolbar">
          <div class="proj-scope-group72" role="group" aria-label="Filter projects">
            <button type="button" id="btnProjScopeAll72" data-pscope="all" aria-pressed="true">All</button>
            <button type="button" id="btnProjScopeFav72" data-pscope="fav" aria-pressed="false">★ Favourites</button>
            <button type="button" id="btnProjScopeRecent72" data-pscope="recent" aria-pressed="false">Recent</button>
          </div>
          <input id="inpProjectFilter" type="search" placeholder="Search catalogue…" class="bg-washi-sheet border border-brass-rule rounded-[2px] px-2 py-0.5 text-[11px] text-sumi" />
          <span id="lblProjResultCount72" class="proj-result-count72"></span>
          <div class="proj-view-sort72">
            <button type="button" id="btnProjectsGalleryView" aria-pressed="true">Gallery</button>
            <button type="button" id="btnProjectsListView" aria-pressed="false">List</button>
            <select id="selProjectSort" aria-label="Sort projects">
              <option value="date">Recently edited</option>
              <option value="name">Name A–Z</option>
              <option value="count">Most seals</option>
              <option value="name-desc">Name Z–A</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>
        <div id="projectsList" class="flex-1 overflow-y-auto p-3 text-xs"></div>
      </div>
      <div id="projectPaneBrands" class="hidden flex-1 flex-col min-h-0 overflow-y-auto p-3 space-y-3 text-xs"></div>
      <div id="projectPanePortable" class="hidden flex-1 flex-col min-h-0 overflow-y-auto p-3 space-y-3 text-xs"></div>
      <div id="projectPaneWall" class="hidden flex-1 flex-col min-h-0 overflow-y-auto p-3 space-y-3 text-xs"></div>
    </div>
  </dialog>
`;

function mountStudioTemplates() {
  const cardEl = document.getElementById('cardPanes');
  if (cardEl && !cardEl.children.length) cardEl.innerHTML = TPL_CARD_PANES;
  const stickerEl = document.getElementById('stickerPanes');
  if (stickerEl && !stickerEl.children.length) stickerEl.innerHTML = TPL_STICKER_PANES;
  const modalsEl = document.getElementById('modalsMount');
  if (modalsEl && !modalsEl.children.length) modalsEl.innerHTML = TPL_MODALS + TPL_OUTPUT;
}
