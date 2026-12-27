"""Verify uploads, unlocked collection use, snapshot fallback and rehydration."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 p=b.new_page(viewport={'width':1320,'height':880})
 p.context.set_offline(True)
 p.set_default_timeout(8000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(e))
 p.goto((root/'index.html').as_uri())
 p.wait_for_selector('#designArt95 button:last-child')
 start=p.evaluate('stickers[0].artRawAssetId')
 with p.expect_file_chooser() as chooser:
  p.click('#designArt95 button:last-child')
 chooser.value.set_files(str(root/'apple-touch-icon.png'))
 p.wait_for_function("id=>stickers[0].artRawAssetId!==id",arg=start)
 p.click('#designArt95 button:first-child')
 p.fill('#simpleTitle20','テスト')
 p.click('#createStepNav button:first-child');p.click('#btnSurpriseStyle')
 assert p.evaluate("stickers[0].titleText==='テスト'")
 art=p.evaluate('getStickerArtUrl(stickers[0])')
 assert p.get_attribute('#designArt95 img','src')==art
 p.click('#workspaceTabs [data-workspace=Lab]')
 p.click('.rooms63 .lab-tool-card-btn76[data-tool=Crests]')
 p.click('[data-key=cutler33_13]')
 p.click('#apply33')
 p.evaluate('async()=>{await persistStudioState();await saveStudioSnapshot(buildSerializedStudioPayload(),null,true)}')
 p.reload()
 p.wait_for_function("()=>cutlerCrestMap.has('cutler33_13')&&stickers[0].kamonType==='cutler33_13'")
 assert p.evaluate("stickers[0].titleText==='テスト'")
 p.wait_for_function("src=>document.querySelector('#designArt95 img')?.getAttribute('src')===src",arg=art)
 p.evaluate("async()=>{await idbPutKey('autosave',{});}")
 p.reload()
 p.wait_for_function("()=>stickers[0].titleText==='テスト'")
 assert not errors,errors
 print('Upload, restored illustration, snapshot fallback passed')
 b.close()
