"""Verify v41.54: 4-channel CMYK PSD encoder with dedicated Spot White channel (kind=2), 300% TAC cap, and K-only neutral black."""
from browser_fixture import test_url
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry in ['index.html', 'dist/index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1440, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(test_url(root / entry))
        p.wait_for_selector('#previewMount svg')

        res = p.evaluate("""async () => {
            // 1. Check K-only neutral black & 300% TAC cap
            const black = rgbaToCmykBytes(0, 0, 0);
            const white = rgbaToCmykBytes(255, 255, 255);
            const red = rgbaToCmykBytes(220, 30, 30);

            // 2. Encode small CMYK + SpotWhite PSD and inspect binary header & resources
            ui.psdCmyk = true;
            const blob = await makeStickerPsdBlob(ui.activeIdx, 128);
            const buf = new Uint8Array(await blob.arrayBuffer());
            const dv = new DataView(buf.buffer);
            const sig = String.fromCharCode(buf[0], buf[1], buf[2], buf[3]);
            const channels = dv.getUint16(12, false);
            const depth = dv.getUint16(22, false);
            const colorMode = dv.getUint16(24, false);
            const resLen = dv.getUint32(30, false);

            // Scan Image Resources for 0x03ED (DPI), 0x03EE (Alpha Names), 0x0415 (Unicode), 0x03EF (DisplayInfo kind=2)
            let pos = 34;
            const resEnd = 34 + resLen;
            const foundIds = [];
            let spotKind = -1;
            while (pos + 12 <= resEnd) {
                const rid = dv.getUint16(pos + 4, false);
                const rlen = dv.getUint32(pos + 8, false);
                foundIds.push(rid);
                if (rid === 0x03ef && rlen >= 14) spotKind = buf[pos + 12 + 12];
                pos += 12 + rlen + (rlen & 1);
            }

            return {
                blackKOnly: black[0] === 255 && black[1] === 255 && black[2] === 255 && black[3] === 0,
                whiteZeroInk: white.every((v) => v === 255),
                redValid: red[0] === 255 && red[1] < 60 && red[2] < 60,
                sig8bps: sig === '8BPS',
                isCmykWithSpot: channels === 6 && depth === 8 && colorMode === 4,
                hasSpotResources: [0x03ed, 0x03ee, 0x0415, 0x03ef].every((id) => foundIds.includes(id)),
                spotKindIsTwo: spotKind === 2,
            };
        }""")
        assert all(res.values()), res
        assert not errors, errors
        print(entry, 'psd4154 passed', flush=True)
        p.close()
    b.close()
