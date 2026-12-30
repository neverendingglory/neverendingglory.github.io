"""Verify the generated local report and its links in an offline context."""
import os, re, json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from sweep import ROOT,AUDIT as OUT

def verify():
    backlog=ROOT/'BUG_BACKLOG.md'
    missing=[]
    if backlog.exists():
        for link in re.findall(r'\]\((qa/ui-audit/results/[^)]+)\)',backlog.read_text('utf8')):
            if not (ROOT/link).is_file():missing.append(link)
    if missing:print(f'Warning: {len(missing)} missing legacy backlog links. First: {missing[0]}')
    with sync_playwright() as pw:
        exe=os.getenv('CHROMIUM') or next((Path.home()/'AppData/Local/ms-playwright').glob('chromium_headless_shell-*/**/chrome-headless-shell.exe'),None)
        browser=pw.chromium.launch(executable_path=exe)
        p=browser.new_page(offline=True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto((OUT/'index.html').as_uri(),timeout=60000)
        # Small and failures-only audits may have fewer than one gallery page.
        total=p.evaluate('new Set(data.map(r=>r[4]).filter(Boolean)).size')
        assert p.locator('main button').count()==min(total,72)
        if total>72:
            p.click('#more')
            assert p.locator('main button').count()==min(total,144)
        if total:
            p.locator('main button').first.click()
            p.wait_for_function("()=>document.querySelector('#pair img') && [...document.querySelectorAll('#pair img')].every(im=>im.naturalWidth>0)")
            p.keyboard.press('Escape')
            assert not p.locator('dialog').is_visible()
        p.select_option('#filter','all')
        size,batch=p.evaluate('data[0].slice(0,2)')
        p.select_option('#size',size)
        p.select_option('#batch',batch)
        assert p.locator('main button').count()
        p.select_option('#batch','')
        p.select_option('#size','')
        p.select_option('#filter','fail')
        assert p.locator('main button').count()==min(72,p.evaluate('data.filter(r=>r[6]).length'))
        assert not errors,errors
        browser.close()
    print('Current gallery, filters, images and dismissal verified.')
    pending={key:r['pending'] for key,r in json.loads((OUT/'progress.json').read_text('utf8')).items() if r['pending']}
    print('Pending', {key:len(names) for key,names in pending.items()})
    if missing and '--strict-backlog' in sys.argv:
        raise SystemExit('Missing historical backlog images.')

if __name__=='__main__':verify()
