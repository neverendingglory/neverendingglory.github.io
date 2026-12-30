"""Characters shares the existing design tools without applying previews."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=b.new_page()
    p.context.set_offline(True)
    p.set_default_timeout(6000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack[:400]))
    p.goto((root/'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')
    c=p.click
    original=p.evaluate('[ui.activeIdx,getStickerArtUrl(stickers[ui.activeIdx])]')
    p.click('#workspaceTabs [data-workspace=Lab]')
    p.click('.rooms63 .roomArt63[data-tool="Character library"]')
    p.wait_for_selector('.tiles84 button')
    assert p.locator('.tiles84 img').count()==13
    for width in (390,768,1024,1366,1440,1920):
        p.set_viewport_size(dict(width=width,height=850))
        p.wait_for_timeout(210)
        assert p.evaluate("""[...document.querySelectorAll('#workspaceTabs button,#workspaceTabs,#pressLab > section,#pressHeader')].every(e=>e.scrollWidth<=e.clientWidth+2)"""),(width,p.evaluate("""[...document.querySelectorAll('#workspaceTabs button,#workspaceTabs,#pressLab > section,#pressHeader')].map(e=>[e.id||e.textContent.slice(0,10),e.clientWidth,e.scrollWidth])"""))
    p.fill('.filter84 input','天狗')
    assert p.locator('.tiles84 button').count()==2
    c('.tiles84 button')
    p.wait_for_selector('#ccThumbGrid95 button')
    p.fill('#ccCustomName56','Red tengu')
    c('#ccSaveCustom56')
    c('[data-room84=gallery]')
    p.fill('.filter84 input','')
    c('.filter84 button')
    assert p.locator('.tiles84 strong').all_text_contents()==['Red tengu']
    c('.tiles84 button')
    c('#labClose')
    p.wait_for_timeout(150)
    assert p.evaluate('[ui.activeIdx,getStickerArtUrl(stickers[ui.activeIdx])]')==original
    p.click('#createStepNav button:nth-child(2)')
    c('#btnChooseStarter')
    c('[data-room84=builder]')
    c('#btnCcChibiToggle95')
    c('[data-room84=gallery]')
    c('[data-room84=builder]')
    assert p.get_attribute('#btnCcChibiToggle95','aria-pressed')=='true'
    c('#labHome63')
    c('.rooms63 .lab-tool-card-btn76[data-tool="Builder"]')
    assert p.get_attribute('#btnCcChibiToggle95','aria-pressed')=='true'
    c('#useMonster20')
    p.wait_for_timeout(400)
    assert p.evaluate('!!stickers[ui.activeIdx].builder20')
    p.click('#workspaceTabs [data-workspace=Lab]')
    p.click('.rooms63 .roomArt63[data-tool="Character library"]')
    c('[data-room84=upload]')
    before=p.evaluate('getStickerArtUrl(stickers[ui.activeIdx])')
    p.set_input_files('#upload84 input',root/'icon-192.png')
    p.wait_for_selector('#upload84 button:enabled')
    assert before==p.evaluate('getStickerArtUrl(stickers[ui.activeIdx])')
    c('#upload84 button')
    p.wait_for_selector('#pressLab',state='hidden')
    assert before!=p.evaluate('getStickerArtUrl(stickers[ui.activeIdx])')
    p.click('#workspaceTabs [data-workspace=Lab]')
    p.click('.rooms63 .roomArt63[data-tool="Character library"]')
    c('#labHome63')
    c('.rooms63 .lab-tool-card-btn76[data-tool="Builder"]')
    p.wait_for_selector('#ccThumbGrid95 button')
    c('[data-room84=gallery]')
    p.wait_for_selector('#gallery84')
    c('button[data-workspace=Studio]')
    p.wait_for_selector('#pressLab',state='hidden')
    assert p.input_value('#selWorkspace')=='Studio'
    assert not errors,errors
    print('Characters passed')
    b.close()
