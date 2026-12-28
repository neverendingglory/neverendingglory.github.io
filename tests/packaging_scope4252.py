"""Offline historical gallery scope, preview parity and plate isolation."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    p = browser.new_page(viewport={"width":1440,"height":920})
    p.context.set_offline(True)
    errors = []
    p.on("pageerror",lambda error: errors.append(str(error)))
    p.set_default_timeout(12000)
    p.goto((root/'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')
    ev = p.evaluate
    ev(r"""()=>{
        const base=stickers[0];
        base.uraLore="Keep these field notes.";
        base.monsterProfile43={voice:"toy",traits:{eyes:"many"}};
        base.uraRumor="Keep this rumour.";
        stickers=[base,structuredClone(base),structuredClone(base)];
        stickers[1].titleText='天狗';
        stickers[1].lockStock23=true;
        stickers[1].cardOverride=structuredClone(sharedCard);
        stickers[1].cardOverride.brandLeft='天狗';
        stickers[2].titleText='THIRD';
        ui.activeIdx=0;
        ui.stickerBackStock='washi';
        syncActiveCardBinding();syncAllControls();commitHistoryNow();
        window.before52=JSON.stringify(buildSerializedStudioPayload());
        window.history52=historyPast.length;
        window.canonical52=el=>Array.from(el.querySelectorAll('.hist42-box > svg, .hist42-single-prev > svg, .hist42-pair-prev > figure > svg')).map(svg=>
            svg.outerHTML.replace(/hp42-\d+-|lab\d+-/g,'id-'));
        window.read52=()=>canonical52(document.querySelector('#histPkgPreview42'));
        window.actual52=(tab='suite')=>{
            const d=document.createElement('div');
            d.innerHTML=renderHistoricalPackagingPreview42('indigo-textile-workshop',stickers[0],tab,true);
            return canonical52(d);
        };
        openHistoricalPackagingModal42('indigo-textile-workshop');
    }""")
    def scope(k, value):
        p.locator(f'[data-hscope="{k}"]').set_checked(value)
    def tab(k):
        p.click(f'[data-hsurf="{k}"]')
    def close():
        p.wait_for_selector('#histPackagingModal42',state='detached')
    assert not p.is_checked('[data-hscope=stock]')
    ev('window.base52=actual52();window.full52=read52();true')
    assert ev('read52().length===6 && full52[0]!==base52[0]')
    for k in ('sticker','card','header','ofuda'):
        scope(k,False)
    assert p.is_disabled('#btnHistPkgApply42') and p.is_disabled('#btnHistPkgApplyAll42')
    assert ev('read52().every((s,i)=>s===base52[i])')
    tab('sticker-back')
    scope('stock',True)
    assert ev('read52()[0]!==base52[1]')
    assert p.is_disabled('#btnHistPkgApply42') and p.is_enabled('#btnHistPkgApplyAll42')
    scope('stock',False)
    tab('header')
    scope('header',True)
    assert ev('read52()[0]!==actual52("header")[0]')
    p.check('#chkHistPkgBefore42')
    scope('card',True)
    assert ev('read52()[0]===actual52("header")[0]')
    p.uncheck('#chkHistPkgBefore42')
    tab('suite')
    assert ev('read52()[0]===base52[0] && read52()[2]!==base52[2]')
    assert ev('JSON.stringify(buildSerializedStudioPayload())===before52 && historyPast.length===history52')
    ev('window.proof52=read52();true')
    p.click('#btnHistPkgApply42')
    close()
    assert ev('stickers[0].cardOverride===card && card!==sharedCard && card.pattern==="asanoha"')
    assert ev('JSON.stringify(sharedCard)===JSON.stringify(JSON.parse(before52).card)')
    assert ev('JSON.stringify(stickers.slice(1))===JSON.stringify(JSON.parse(before52).stickers.slice(1))')
    def parity():
        changed=ev("""()=>actual52().map((x,i)=>{
            const y=proof52[i];
            if(x===y)return null;
            let j=0;while(x[j]===y[j])j++;
            return [i,j,x.slice(j,j+64),y.slice(j,j+64)];
        }).filter(Boolean)""")
        assert not changed,changed
    parity()
    assert ev('historyPast.length===history52+1')
    ev('performUndo()')
    assert ev('JSON.stringify(buildSerializedStudioPayload())===before52')
    ev("openHistoricalPackagingModal42('indigo-textile-workshop')")
    scope('card',False)
    scope('ofuda',False)
    scope('header',False)
    ev('window.proof52=read52();true')
    p.click('#btnHistPkgApply42')
    close()
    assert ev('!stickers[0].cardOverride && ui.stickerBackStock==="washi"')
    parity()
    ev("performUndo();openHistoricalPackagingModal42('indigo-textile-workshop')")
    scope('stock',True)
    ev('window.proof52=read52();true')
    p.click('#btnHistPkgApplyAll42')
    close()
    parity()
    assert ev("""()=>{
        const old=JSON.parse(before52).stickers[1];
        return ui.stickerBackStock==='sky' && sharedCard.pattern==='asanoha' &&
            stickers[1].cardOverride.pattern==='asanoha' && stickers[1].holoStyle===old.holoStyle &&
            stickers[1].cardOverride.headFont==='Noto Serif JP' &&
            sharedCard.sashiko37!==stickers[1].cardOverride.sashiko37 &&
            stickers[0].uraLore==='Keep these field notes.' && stickers[0].monsterProfile43.voice==='toy';
    }""")
    ev('performUndo()')
    assert ev('JSON.stringify(buildSerializedStudioPayload())===before52')
    ev('performRedo()')
    parity()
    assert not errors,errors
    browser.close()
    print('Historical packaging preview and scope passed')
