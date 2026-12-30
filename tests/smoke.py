from playwright.sync_api import sync_playwright
from pathlib import Path
import os, tempfile, struct
root=Path(__file__).resolve().parents[1]
work=tempfile.TemporaryDirectory()
os.chdir(work.name)
with sync_playwright() as x:
    b=x.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=b.new_page(viewport={'width':1350,'height':930})
    p.set_default_timeout(60000)
    errors=[]
    p.on('pageerror',lambda e:(print(e.stack),errors.append(e)))
    p.context.set_offline(True)
    def load(name):p.goto(Path(name).absolute().as_uri())
    E=p.evaluate
    C=p.click
    def tab(name):C('[data-panel="'+name+'"]')
    load(root/'index.html')
    C('#btnLayers')
    C('#layerShelf button:first-child')
    C('#caption21')
    p.fill('#text21','HELLO')
    C('#add21')
    p.screenshot(path='layer21.png')
    C('#apply21')
    assert E('objects21(stickers[0]).length')==3, 'objects'
    C('#btnMainUndo')
    assert E('objects21(stickers[0]).length')==0, 'undo'
    C('#btnMainRedo')
    assert E('objects21(stickers[0]).length')==3, 'redo'
    result=E('''async()=>{const pl=JSON.parse(JSON.stringify(buildSerializedStudioPayload()));applyLoadedStudioState(pl,{replaceAssets:true});let svg=await makeStickerSvg(0,'testing-',{includeArt:true});return [(svg.match(/data-object21/g)||[]).length,svg.length,svg.includes('HELLO'),new DOMParser().parseFromString(svg,'image/svg+xml').querySelector('parsererror')?.textContent]}''')
    assert result[0]==3 and result[2:] == [True,None],result
    for name,func in [('seal21.png','makeStickerPng(0,512,false)'),('white21.png','makeWhiteUnderbasePng(0,512,0,false)'),('test21.psd','makeStickerPsdBlob(0,512)')]:
        with p.expect_download(timeout=60000) as e:E('async()=>downloadBlob(await '+func+',"'+name+'")')
        e.value.save_as(''+name)
        print('export',name)
    assert all(b'Layer_%d_'%i in Path('test21.psd').read_bytes() for i in range(1,4))
    C('#btnLayers');tab('Colourways');C('#tint21');C('.labGrid article:first-child button');C('#labApply')
    assert E('stickers[0].tint21 && labPreview(stickers[0]).includes("tint21")')
    C('#btnLayers');tab('Foil');C('#custom21')
    p.set_input_files('#tileFile21','white21.png')
    C('#useFoil21')
    print("custom",E('''()=>{const pl=JSON.parse(JSON.stringify(buildSerializedStudioPayload()));applyLoadedStudioState(pl,{replaceAssets:true});renderStageNow();return [stickers[0].holoStyle,labPreview(stickers[0]).includes("ownStock"),document.querySelectorAll('#previewMount pattern[id$="ownStock"]').length]}'''))
    assert E('''document.querySelectorAll('#previewMount pattern[id$="ownStock"]').length''')==2
    assert E('''async()=>{
        const a=await makeStickerSvg(0,'ink-',{includeBackdrop:true,includeArt:true});
        const b=await makeStickerSvg(0,'clear-',{includeBackdrop:false,includeArt:true});
        return a.includes('ownStock')&&!b.includes('ownStock')&&a.includes('tint21')&&b.includes('tint21');
    }''')
    C('#btnLayers');tab('History');C('#snap21')
    p.wait_for_selector('#snapshotList button')
    print('history',p.inner_text('#snapshotList')[:95])
    if os.getenv('ICC'):
        C('[data-workspace=Production]');C('#btnProdPrintProof')
        p.set_input_files('#icc20',os.environ['ICC'])
        E('labEl("selStickerRes").value="1024"')
        with p.expect_download(timeout=45000) as dl:C('#cmyk21')
        dl.value.save_as('proof21.tif')
        print('tiff ok')
        d=Path('proof21.tif').read_bytes()
        tags={k:(n,v) for k,t,n,v in [struct.unpack_from('<HHII',d,10+i*12) for i in range(struct.unpack_from('<H',d,8)[0])]}
        assert tags[262][1]==5 and tags[277][1]==5 and tags[338][1]==2
        n,v=tags[34675]
        assert d[v:v+n]==Path(os.environ['ICC']).read_bytes()
    tab('Builder');C('#useMonster20');C('#btnLayers');tab('Vectors')
    print('handles',p.locator('.vector-preview circle').count())
    assert p.locator('.vector-preview circle').count()>0
    load(root/'prism_seal_studio_bundled.html')
    C('#btnLayers');C('#caption21');C('#apply21')
    print('bundle',p.locator('#previewMount [data-object21]').count(),len(errors))
    assert not errors and p.locator('#previewMount [data-object21]').count()>0
    b.close()
work.cleanup()
