# Offline Playwright UI audit

Run these commands from the repository root with Python 3.11+, Playwright, Chromium and Pillow installed. The runner uses a local Playwright Chromium headless shell on Windows when present. Set CHROMIUM to a browser executable to override it.

```powershell
python qa/ui-audit/sweep.py
python qa/ui-audit/report.py
```

Open `qa/ui-audit/results/index.html` directly. Choose All steps to see repeated frames, or filter by viewport, route, action or flag. Select a thumbnail to compare it with the preceding capture. Arrow keys move through the filtered results. Select either full image to open it at native size.

## Resuming

Run the same command after interruption. Each viewport has a separate progress.json written atomically after every route. Incomplete routes restart from a fresh default project. The combined progress.json and gallery are rebuilt by report.py. Completed batches include failed actions so a persistent fault cannot stall the remaining audit.

```powershell
$env:JOBS = '2'
$env:RETRY = '1'
python qa/ui-audit/sweep.py '^(header-brand|sections-card)$'
Remove-Item Env:RETRY
python qa/ui-audit/report.py
```

A positional regular expression selects route names. RETRY revisits failed batches. FORCE reruns every selected batch including those with only console errors. Use a fresh results directory for a different app revision by moving the old results directory aside. Do not run two writers for the same viewport. The gallery points at the original frame when multiple actions produce the same JPEG. Images remain in the first route that produced their digest. Keep the results tree together.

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

- `sweep.py` owns the browser, isolation, actions, screenshot hashing and checkpoints. `routes.py` defines additional paths. Use ordinary Playwright selectors, `~` for hover, `=right` for a context click, `=key` for an increment, `=fill` for disposable text, `=select` for an alternate option and `=>value` to pick an explicit value.
- `@selector` expands the visible form controls and closed disclosures under the selector via `fields.js`. It takes a snapshot on entry. Test dependent fields before changing their parent mode. Add explicit paths for new conditional panels. Review new buttons for side effects before including them.
- `measure.js` records control names, selected states, bounds, hit-test candidates, overflow, target size and estimated contrast before capture. Flags are leads for review. Validate them against the images and interaction traces.
- `report.py` generates a local HTML gallery from `gallery.html`, CSV inventories and a coverage summary. Run it independently to inspect a partial audit. Reviewed findings are maintained separately in the root BUG_BACKLOG.md.
- Contexts are offline, with service workers blocked, downloads disabled and fresh browser storage. Upload routes use the repository icon as a disposable fixture. The suite does not use a personal browser profile. Native OS menus, final file delivery and external operations are outside its scope.
- Use the `fields-` routes for settled Lab previews. Early `lab-` captures may show render progress. A sent action is not a visual assertion. Read the route errors and inspect before and after states before classifying a defect.

