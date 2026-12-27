from playwright.sync_api import sync_playwright
from pathlib import Path
import os
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for path,width in [('index.html',1400),('dist/index.html',390),('prism_seal_studio_bundled.html',1280)]:
        p=b.new_page(viewport={'width':width,'height':844})
        p.set_default_timeout(6000)
        p.context.set_offline(True)
        errors=[]
        p.on('pageerror',lambda err:errors.append(str(err)))
        p.goto((root/path).as_uri())
        p.click('#createStepNav button:nth-child(2)')
        p.fill('#simpleTitle20','KAIRA')
        p.wait_for_function("Array.from(document.querySelectorAll('.featured-mini-svg')).filter(e=>e.innerHTML.includes('KAIRA')).length===3")
        p.click('#createStepNav button:first-child');p.click('#btnBrowseCollections')
        q=p.locator('#inpCollectionSearch')
        q.fill('zzz')
        assert not p.is_visible('#btnApplyCollection')
        q.fill('showa')
        assert p.locator('.collection-list button:visible').count()==1
        assert 'ホラー' in p.inner_text('#lblCollectionName')
        q.press('Escape')
        assert p.locator('.collection-list button:visible').count()==15
        q.press('ArrowDown')
        assert '妖怪' in p.inner_text('#lblCollectionName')
        q.fill('昭和')
        if os.getenv('PREVIEW'):p.screenshot(path='/tmp/proof405-'+str(width)+'.png')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        scope=p.locator('#btnCardScopeIndependent')
        original=p.input_value('#cPattern')
        if path=='index.html':old=p.evaluate('JSON.stringify(sharedCard)')
        p.click('#btnApplySeparateCard')
        assert scope.get_attribute('aria-pressed')=='true'
        assert p.input_value('#cPattern')=='web20'
        if path=='index.html':assert old==p.evaluate('JSON.stringify(sharedCard)')
        p.click('#btnMainUndo')
        assert scope.get_attribute('aria-pressed')=='false'
        assert p.input_value('#cPattern')==original and p.input_value('#simpleTitle20')=='KAIRA'
        if path=='index.html':
            p.evaluate("()=>{Object.assign(stickers[0],{lockStock23:true,backdrop:'transparent',holoStyle:'ice22'});renderStageNow()}")
            p.wait_for_timeout(350)
            assert p.evaluate("effectiveLook(stickers[0],buildCollectionTheme(0,stickers[0])).backdrop===undefined")
            p.click('[data-look="0"]')
            assert p.evaluate("stickers[0].backdrop==='transparent' && stickers[0].holoStyle==='ice22'")
        assert not errors,errors
        print(path,'passed',flush=True)
        p.close()
