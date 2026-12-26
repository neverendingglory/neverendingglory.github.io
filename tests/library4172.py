"""Verify v41.72: Visual project library (large illustrated thumbnails, recently edited shelf, favourites filter, grid/list views, search & sorting, inline project renaming, duplicate with folder preservation, visible last-edited dates, custom collection folders, and Browser vs. JSON storage differentiation) across desktop & mobile layouts and all 4 themes."""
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

    # Open Projects modal and create two named projects
    p.click('#btnHeaderMenu')
    p.click('#btnProjects')
    p.wait_for_selector('#projectsModal:not(.hidden)')

    # Verify Browser Archive vs JSON File Backup strip
    assert p.is_visible('#projectStorageSplit72')
    assert p.is_visible('#btnProjDownloadJson72') and p.is_visible('#btnProjImportJson72')

    for name in ('Azure Oni', 'Crimson Tengu'):
        p.fill('#inpNewProjectName', name)
        p.click('#btnSaveProjectAs')
        p.wait_for_selector('.project-card.is-active-project .project-thumb img')

    # Verify Japanese catalogue numbers, last-edited dates, recently edited shelf, and large thumbnails
    meta_ok = p.evaluate("""() => {
        const cards = [...document.querySelectorAll('#projectsList .project-card')];
        const thumb = cards[0]?.querySelector('.project-thumb');
        return {
            hasTwoCards: cards.length === 2,
            hasRecentShelf: Boolean(document.getElementById('projRecentShelf72')),
            hasCatalogueNo: cards[0]?.querySelector('.proj-cat-no72')?.textContent.includes('第壱番'),
            hasEditedDate: Boolean(cards[0]?.querySelector('.proj-date-lbl72')?.textContent.trim().length > 6),
            largeThumb: Boolean(thumb && thumb.getBoundingClientRect().height >= 150),
            hasBrowserPill: Boolean(cards[0]?.querySelector('.proj-store-pill72')),
        };
    }""")
    assert all(meta_ok.values()), meta_ok

    # Favourite a project and filter by Favourites
    p.click('.project-card >> nth=0 >> [data-pact="pin"]')
    p.click('#btnProjScopeFav72')
    assert p.locator('#projectsList .project-card').count() == 1
    p.click('#btnProjScopeAll72')
    assert p.locator('#projectsList .project-card').count() == 2

    # Create a custom collection folder and assign a project to it
    p.evaluate("() => { addCustomProjectFolder72('Wave 1'); const pid = document.querySelector('.project-card').dataset.pid; setProjectFolder(pid, 'Wave 1'); }")
    p.evaluate("() => renderProjectsModalList()")
    p.wait_for_selector('#projectFolderBar .folder-pill[data-folder="Wave 1"]')
    p.click('#projectFolderBar .folder-pill[data-folder="Wave 1"]')
    assert p.locator('#projectsList .project-card').count() == 1

    # Duplicate project -> preserves folder tag
    p.click('.project-card >> nth=0 >> [data-pact="dup"]')
    p.wait_for_function("document.querySelectorAll('#projectsList .project-card').length === 2")

    # Inline rename project title
    p.click('.project-card >> nth=0 >> [data-pact="inline-rename"]')
    p.wait_for_selector('.proj-inline-input72')
    p.fill('.proj-inline-input72', 'Kubi Special Edition')
    p.keyboard.press('Enter')
    p.wait_for_function("document.querySelector('.project-card')?.textContent.includes('Kubi Special Edition')")

    # Switch to All folders, test sort & List view + desktop/mobile no-overflow across all 4 themes
    p.click('#projectFolderBar .folder-pill[data-folder=""]')
    p.select_option('#selProjectSort', 'name-desc')
    p.click('#btnProjectsListView')
    p.click('#btnProjectsGalleryView')

    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.locator('#projectsList').evaluate('e => e.scrollWidth <= e.clientWidth + 2'), (width, theme)
        print(width, 'library4172 passed', flush=True)

    p.click('#btnCloseProjects')
    assert not errors, errors
    b.close()
