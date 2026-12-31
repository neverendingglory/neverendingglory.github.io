# Offline Playwright UI audit

Run the comprehensive sweep and report from the repository root with Python 3.11+, Playwright, Chromium and Pillow installed. The runner uses a local Playwright Chromium headless shell on Windows when present. Set CHROMIUM to a browser executable to override it.

```powershell
python qa/ui-audit/sweep.py
python qa/ui-audit/report.py
```

## Desktop Create checks

Run `python tests/create_inspectors.py` for the four desktop Create steps, inspector fit, editing and navigation at 1200×570, 1280×610, 1366×768 and 1920×1080. For a focused Create layout check at two desktop widths, use the [visual baseline tool](../../docs/VISUAL_REGRESSION.md) from the repository root.

```powershell
python tests/visual_baseline.py --mode audit --views create --widths 1366,1920 --themes washi --langs en --long-label-langs=
```

The empty `--long-label-langs=` skips the additional 390 and 1440 px language checks for this focused run. Keep them in full regression coverage. It does not capture every step. The sweep's `--primary-only` includes a phone. Check the pending route count before interpreting any coverage report. Zero failures in a partial run apply only to the executed routes.

## Focused layout review

From the repository root, use the following for the packaging and Studio changes. It runs only these routes on desktop and phone. Use FORCE for a fresh review of previously completed routes.

```powershell
$env:FORCE = '1'
try {
    python qa/ui-audit/sweep.py --primary-only --max-screenshots 40 '^(lab-packaging|preview-kit|create-card|studio-card-window|studio-sticker-tabs)$'
    python qa/ui-audit/report.py
} finally {
    Remove-Item Env:FORCE
}
```

## Capture policy

The comprehensive sweep executes every selected route, assertion, field interaction and measurement at all six sizes. The default budget is **200 routine screenshots across the audit**, up to 100 at 1920x1080 and 100 at 390x844. The larger size gets the odd slot. A smaller set of distinct layouts leaves unused slots. Worker count does not multiply the limit.

Only the initial view, navigation destinations and newly opened overlays are candidates. Layout identity includes workspace, product, step, inspector, Lab tool, dialog, card face, language and theme. Routine typing, selections, hover, assertions and repeated visits do not request images.

**Failure evidence is exempt from the routine limit.** The runner attempts a screenshot at each failed action, assertion or startup, at any size, even when the budget is zero. Identical JPEGs share storage per viewport. A closed page can prevent capture. See `capture-errors.csv` for missing evidence. Console messages and measurement flags remain in the trace without triggering extra images.

```powershell
# Smaller review set
python qa/ui-audit/sweep.py --max-screenshots 60
# Functional checks with failure screenshots only
python qa/ui-audit/sweep.py --max-screenshots 0
```

`MAX_SCREENSHOTS` sets the default for a session. The command-line option overrides it. Run `python qa/ui-audit/test_capture.py` for lightweight browser-free checks.

Open `qa/ui-audit/results/compact/index.html` after generating the report. Unique frames shows captured images. All steps includes interactions without images. A previous capture can be several steps earlier. Failed actions and `failures.csv` link to failure evidence when available. Original results and the separate targeted review scripts are unchanged.

## Resuming

Run the same command after interruption. Each viewport has a separate progress.json written atomically after every route. Incomplete routes restart from a fresh default project. The combined progress.json and gallery are rebuilt by report.py. Completed batches include failed actions so a persistent fault cannot stall the remaining audit.

```powershell
$env:JOBS = '2'
$env:RETRY = '1'
python qa/ui-audit/sweep.py '^(header-brand|sections-card)$'
Remove-Item Env:RETRY
python qa/ui-audit/report.py
```

A positional regular expression selects route names. RETRY revisits failed batches. FORCE reruns every selected batch including those with only console errors. Each viewport's `layouts.json` preserves its allocation across restarts. A forced or retried route can refresh its own slots. Changing the limit does not delete existing files or revisit completed routes. Use a fresh `results/compact` directory for a different revision or capture policy. Run one sweep process at a time.

## Checking the updated routes

After changing selectors, use `FORCE=1` for the selected routes so saved results do not skip them. The following PowerShell example limits the run to three workflows across the configured sizes.

```powershell
$env:FORCE = '1'
try {
    python qa/ui-audit/sweep.py '^(details|reverse-draft|preflight-return)$'
} finally {
    Remove-Item Env:FORCE
}
```

The runner records assertion failures in each route trace. Inspect the failure count even when the command exits normally. The `visible` and `focus` steps check a selector. The `value` step takes an ID selector followed by expected text. The `rendered` step checks text in the sticker-back SVG. Use `=fill:text` to enter a specific search term and `=>` with no suffix for an option with an empty value.

## Scope and maintenance

- `sweep.py` owns the browser, isolation, actions, and checkpoints. `capture.py` owns visual selection, storage and thumbnails. `routes.py` defines additional paths. Use ordinary Playwright selectors, `~` for hover, `=right` for a context click, `=key` for an increment, `=fill` for disposable text, `=select` for an alternate option and `=>value` to pick an explicit value.
- `@selector` expands the visible form controls and closed disclosures under the selector via `fields.js`. It inventories controls on entry. Test dependent fields before changing their parent mode. Add explicit paths for new conditional panels. Review new buttons for side effects before including them.
- `measure.js` records control names, selected states, bounds, hit-test candidates, overflow, target size and estimated contrast even when screenshot capture is off. Flags are leads for review. Validate them against the images and interaction traces.
- `report.py` generates a local HTML gallery from `gallery.html`, CSV inventories and a coverage summary. Run it independently to inspect a partial audit. Reviewed findings are maintained separately in the root BUG_BACKLOG.md.
- Contexts are offline, with service workers blocked, downloads disabled and fresh browser storage. Upload routes use the repository icon as a disposable fixture. The suite does not use a personal browser profile. Native OS menus, final file delivery and external operations are outside its scope.
- Use the `fields-` routes for settled Lab previews. Early `lab-` captures may show render progress. A sent action is not a visual assertion. Read the route errors and inspect before and after states before classifying a defect.
