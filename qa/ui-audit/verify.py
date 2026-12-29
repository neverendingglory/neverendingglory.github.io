"""Verify the generated local report and its links in an offline context."""
import os, re, json
from pathlib import Path
from playwright.sync_api import sync_playwright
from sweep import ROOT,OUT

def verify():
    backlog=ROOT/'BUG_BACKLOG.md'
    if backlog.exists():
        for link in re.findall(r'\]\((qa/ui-audit/results/[^)]+)\)',backlog.read_text('utf8')):
            assert (ROOT/link).is_file(),link
    with sync_playwright() as pw:
        exe=os.getenv('CHROMIUM') or next((Path.home()/'AppData/Local/ms-playwright').glob('chromium_headless_shell-*/**/chrome-headless-shell.exe'),None)
        browser=pw.chromium.launch(executable_path=exe)
        p=browser.new_page(offline=True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto((OUT/'index.html').as_uri(),timeout=60000)
        p.wait_for_selector('main button')
        assert p.locator('main button').count()==72
        p.click('#more')
        assert p.locator('main button').count()==144
        p.select_option('#size','390x844')
        p.select_option('#batch','font-change')
        p.select_option('#filter','all')
        p.fill('#search','hcFont42')
        p.locator('main button').first.click()
        p.wait_for_function('''()=>document.querySelectorAll('#pair img').length===2&&[...document.querySelectorAll('#pair img')].every(im=>im.naturalWidth===390)''')
        p.click('#next')
        p.keyboard.press('Escape')
        assert not p.locator('dialog').is_visible()
        p.select_option('#batch','')
        p.fill('#search','')
        p.select_option('#filter','fail')
        assert p.locator('main button').count()
        assert not errors,errors
        browser.close()
    print('Backlog links, gallery paging, filters, before/after images and dismissal verified.')
    pending={key:r['pending'] for key,r in json.loads((OUT/'progress.json').read_text('utf8')).items() if r['pending']}
    print('Pending',pending)

if __name__=='__main__':verify()
