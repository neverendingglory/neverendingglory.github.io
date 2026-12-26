"""Verify v41.57: Realistic sofubi product photography studio (6 studio backdrops, 6 lighting rigs, 4 aspect ratios, film grading, reflections, new studio scenes, and Drop Shoot Pack)."""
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

        res = p.evaluate("""() => {
            const c = document.createElement('canvas');
            c.width = 400;
            c.height = 500;
            const g = c.getContext('2d');
            const r1 = renderStudioBackdrop57(g, 400, 500, 'neon', '#96734f', 'neon', -35, 0.7);
            applyPhotoGrade57(g, 400, 500, 'showa');
            const r2 = renderStudioBackdrop57(g, 400, 500, 'hinoki', '#b99364', 'darkroom', 20, 0.8);
            return {
                hasBackdrops: Object.keys(PHOTO_STUDIO_BACKDROPS57).length >= 6,
                hasLights: Object.keys(PHOTO_STUDIO_LIGHTS57).length >= 6,
                hasAspects: Object.keys(PHOTO_STUDIO_ASPECTS57).length >= 4,
                neonDark: r1.bd.dark === true && r1.horizonY > 250,
                darkroomGid: r2.rig.gid === true,
            };
        }""")
        assert all(res.values()), res
        assert not errors, errors
        print(entry, 'photostudio4157 passed', flush=True)
        p.close()
    b.close()
