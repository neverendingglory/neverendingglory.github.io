"""Offline editor palette, contrast and narrow-layout checks."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

root = Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    p = b.new_page()
    p.context.set_offline(True)
    errors = []
    p.on("pageerror", lambda error: errors.append(str(error)))
    p.set_default_timeout(6000)
    p.goto((root/"index.html").as_uri())
    p.wait_for_selector("#previewMount svg")
    for width in (1440,390):
        p.set_viewport_size(dict(width=width,height=920))
        p.click('[data-workspace="Create"]')
        for theme in ('washi','aizome','shiro','sumi'):
            p.evaluate("t=>setStudioTheme(t)", theme)
            # Wait for palette transitions even on a busy test machine.
            p.evaluate("""async () => {
                await new Promise(requestAnimationFrame);
                const targets = document.querySelectorAll('#btnCreateUpload,#createStepNav button,#seriesStrip button');
                await Promise.allSettled([...targets].flatMap(el=>el.getAnimations().filter(a=>a instanceof CSSTransition).map(a=>a.finished)));
            }""")
            ratios=p.evaluate("""() => {
                // Convert CSS color() and color-mix() to actual sRGB bytes.
                const ctx=document.createElement('canvas').getContext('2d');
                const lum = rgb => {
                  ctx.fillStyle=rgb;
                  ctx.fillRect(0,0,1,1);
                  return Array.from(ctx.getImageData(0,0,1,1).data).slice(0,3).reduce((total,v,i)=>{
                  const x = Number(v)/255;
                  return total+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
                },0)};
                return ['#btnCreateUpload','#createStepNav [aria-current=step]','#seriesStrip [aria-pressed=true]'].map(sel=>{
                  const s=getComputedStyle(document.querySelector(sel));
                  const a=lum(s.color),b=lum(s.backgroundColor);
                  return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
                })
            }""")
            assert min(ratios) >= 4.5,(width,theme,ratios)
        p.click('[data-workspace="Production"]')
        assert p.locator('.prod-group-lbl[data-chapter]').count() == 4
        p.click('[data-workspace="Lab"]')
        for key in ('Home','Templates','Sticker album','Vintage print','Colourways'):
            p.select_option('#labMobileMenu',key,force=True)
            p.wait_for_timeout(150)
            assert p.eval_on_selector('#pressLab > section','s=>s.scrollWidth<=s.clientWidth+2'),(width,key)
        p.click('#labClose')
        print(width,'passed')
    assert not errors,errors
    b.close()
