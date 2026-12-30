"""Offline search navigation and explicit kana application across all builds."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry in ['index.html','dist/index.html','prism_seal_studio_bundled.html']:
        if not (root/entry).exists(): continue
        p=b.new_page(viewport=dict(width=1440,height=900))
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.context.set_offline(True)
        p.set_default_timeout(6000)
        p.goto((root/entry).as_uri())
        C=p.click
        K=p.keyboard.press
        C('#createStepNav button:nth-child(2)')
        for width,height in [(1024,600),(1280,650),(1440,900)]:
            p.set_viewport_size(dict(width=width,height=height))
            assert p.eval_on_selector('#compactToolsBar','e=>e.scrollHeight<=e.clientHeight'), width
            assert p.eval_on_selector('#inpCreateJpName',"""field=>{
                const a=field.getBoundingClientRect(), b=document.querySelector('#kanaSuggestion').getBoundingClientRect();
                return b.width>0 && a.right<=b.left && Math.abs(a.top-b.top)<2;
            }"""), width
        p.fill('#inpCreateJpName','首')
        for name,kana in [('KUBI','クビ'),('GAROBO','ガロボ'),('SHINRA','シンラ'),('KAIRA','カイラ')]:
            p.fill('#simpleTitle20',name)
            assert p.get_attribute('#kanaSuggestion','data-kana')==kana
            assert p.input_value('#inpCreateJpName')=='首'
        C('#kanaSuggestion')
        assert p.input_value('#inpCreateJpName')==p.input_value('#sKanjiText')=='カイラ'
        assert not p.is_visible('#kanaSuggestion')
        K('Control+k')
        q='#inpFinderQuery'
        p.fill(q,'variatons')
        K('Enter')
        C('#btnLabBack')
        K("Control+k")
        assert p.evaluate("document.activeElement.id")=="inpFinderQuery"
        assert p.input_value(q)=='variatons'
        p.fill(q,'')
        K('ArrowDown')
        assert 'Ofuda' in p.inner_text('#finderResults [aria-selected=true]')
        K('ArrowUp')
        assert 'Header' in p.inner_text('#finderResults [aria-selected=true]')
        p.fill(q,'ofudaa')
        K('Enter')
        C('#ofudaDoneBtn')
        C('#btnModeKit')
        K('Meta+k')
        p.fill(q,'headr')
        K('Enter')
        C('#done42')
        C('#btnModeKit')
        p.set_viewport_size(dict(width=390,height=844))
        C('#btnLabSearch')
        p.fill(q,'ukiyo')
        assert '浮世絵' in p.inner_text('#finderResults')
        assert p.locator('#finderResults').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        assert not errors,errors
        print(entry,'passed',flush=True)
        p.close()
    b.close()
