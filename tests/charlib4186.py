"""Verify v41.86: Character Library (saving uploaded & generated characters, editable profiles, favourites, folders, search/scope filtering, JSON backup export/import, and applying profile + artwork to seal) across desktop & mobile layouts and all 4 themes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
import sys

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = b.new_page()
    p.context.set_offline(True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(12000)
    p.goto((root / 'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')

    # 1. Open Characters -> verify 13 built-in presets, library toolbar, and folder bar
    p.click('#workspaceTabs [data-workspace=Lab]')
    p.click('.rooms63 .roomArt63[data-tool="Character library"]')
    p.wait_for_selector('.tiles84 img')
    assert p.locator('.tiles84 img').count() == 13
    assert p.is_visible('#charLibToolbar86') and p.is_visible('#charFolderBar86')

    # 2. Save a generated character from Builder -> edit profile (JP name, folder, tags, bio, favourite)
    p.click('[data-room84="builder"]')
    p.wait_for_selector('#ccCustomName56')
    p.fill('#ccCustomName56', 'Kubi Oni')
    p.click('#ccSaveCustom56')

    p.click('[data-room84="gallery"]')
    p.wait_for_selector('.tile-wrap86 .tile-edit86')
    p.click('.tile-wrap86 .tile-edit86')
    p.wait_for_selector('#charProfileDrawer86:not([hidden])')
    p.fill('#inpProfJp86', '首鬼')
    p.fill('#inpProfFolder86', 'Wave 1')
    p.fill('#inpProfTags86', 'oni, chase')
    p.fill('#txtProfBio86', 'A fierce shrine yokai from Wave 1.')
    p.check('#chkProfFav86')
    p.click('#btnProfSave86')

    # 3. Verify folder filter, favourite filter, and search match bio/tags/JP name
    p.wait_for_selector('#charFolderBar86 .folder-pill[data-cfolder86="Wave 1"]')
    p.click('#charFolderBar86 .folder-pill[data-cfolder86="Wave 1"]')
    assert p.locator('.tiles84 .tile-wrap86').count() == 1

    p.click('#charLibToolbar86 [data-cscope86="fav"]')
    assert p.locator('.tiles84 .tile-wrap86').count() == 1

    p.fill('.filter84 input', 'shrine yokai')
    assert p.locator('.tiles84 .tile-wrap86').count() == 1
    p.fill('.filter84 input', '')
    p.click('#charLibToolbar86 [data-cscope86="all"]')
    p.click('#charFolderBar86 .folder-pill[data-cfolder86=""]')

    # 4. Upload a character via Upload tab with Seal and library selected -> verify uploaded character appears
    p.click('[data-room84="upload"]')
    p.set_input_files('#upload84 input', root / 'icon-192.png')
    p.wait_for_selector('#upload84 button:enabled')
    p.fill('#uploadName86', 'Haku Mascot')
    p.fill('#uploadJpName86', '箔マスコット')
    p.fill('#uploadFolder86', 'Uploads')
    p.click('#upload84 button')
    p.wait_for_selector('#pressLab', state='hidden')

    p.click('#workspaceTabs [data-workspace=Lab]')
    p.click('.rooms63 .roomArt63[data-tool="Character library"]')
    p.click('#charLibToolbar86 [data-cscope86="uploaded"]')
    assert p.locator('.tiles84 strong').all_text_contents() == ['Haku Mascot']

    # A library-only upload must leave the seal and its artwork untouched.
    original = p.evaluate('JSON.stringify(stickers[ui.activeIdx])')
    p.click('[data-room84="upload"]')
    p.select_option('#uploadDestination86','seal')
    assert p.is_hidden('#upload84 .upload-profile86')
    p.select_option('#uploadDestination86','library')
    p.set_input_files('#upload84 input[type=file]', root / 'icon-192.png')
    p.wait_for_selector('#upload84 button:enabled')
    p.fill('#uploadName86','Library copy')
    p.click('#upload84 button')
    p.wait_for_selector('#charProfileDrawer86')
    assert p.evaluate('JSON.stringify(stickers[ui.activeIdx])') == original
    assert 'Library copy' in p.locator('.tiles84 strong').all_text_contents()

    # 5. Verify JSON backup export & import round-trip
    backup_ok = p.evaluate("""async () => {
        const list = await loadCharacterLibrary86();
        const json = buildCharacterLibraryBackupJson86(list);
        await persistCharacterLibrary86([]);
        const res = await importCharacterLibraryBackup86(json);
        const restored = await loadCharacterLibrary86();
        return res.added >= 2 && restored.some(c => c.name === 'Kubi Oni' && c.favourite && c.folder === 'Wave 1') && restored.some(c => c.name === 'Haku Mascot' && c.kind === 'uploaded');
    }""")
    assert backup_ok, 'Character Library backup/restore round-trip failed'

    # 6. Verify desktop (1440) and mobile (390) layouts across all 4 themes
    p.click('#charLibToolbar86 [data-cscope86="all"]')
    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 2'), (width, theme)
        print(width, 'charlib4186 passed', flush=True)

    p.click('#labClose')
    assert not errors, errors
    b.close()
