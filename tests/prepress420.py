"""Verify v40.20 prepress upgrades: custom font persistence, 3-level Spot White, and PDF TrimBox/BleedBox."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry in ['index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1380, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(15000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        from browser_fixture import test_url
        p.goto(test_url(root / entry))

        # 1. Verify 3-level Spot White controls & backward-compatible boolean normalization
        p.click('#workspaceTabs [data-workspace="Studio"]')
        p.click('[data-stab="export"]')
        p.click('#btnWmSoft')
        assert p.evaluate('ui.whiteMaskLayers.border === 30 && ui.whiteMaskLayers.art === 100')
        assert p.input_value('#chkWmBorder') == '30'
        assert p.evaluate('normalizeWhiteMaskLayers({art:true,title:false,crestBadge:30,border:"foil"}).border === 0')

        # 2. Verify custom font serialization round-trip
        ok_font = p.evaluate("""() => {
            LOCAL_FONTS.unshift({family:'TestPersistFont',weight:400,url:null,dataUrl:'data:font/woff;base64,AA==',format:'woff'});
            const payload = buildSerializedStudioPayload();
            return Array.isArray(payload.customFonts) && payload.customFonts.some(f => f.family === 'TestPersistFont');
        }""")
        assert ok_font

        # 3. Verify PDF TrimBox / BleedBox helper exists and runs cleanly on Backing Card PDF
        has_boxes = p.evaluate("""async () => {
            const blob = await makeCardPrintPdfBlob(150, true);
            const pdf = await PDFLib.PDFDocument.load(await blob.arrayBuffer());
            const mm = pt => pt * 25.4 / 72;
            const close = (pt, expected) => Math.abs(mm(pt)-expected)<0.01;
            return pdf.getPageCount()===2 && pdf.getPages().every(page=>{
                const trim=page.getTrimBox(), bleed=page.getBleedBox();
                return close(trim.x,3)&&close(trim.y,3)&&close(trim.width,63)&&close(trim.height,88)
                  &&close(bleed.width,69)&&close(bleed.height,94);
            });
        }""")
        assert has_boxes

        assert not errors, errors
        print(entry, 'prepress420 passed', flush=True)
        p.close()
    b.close()
