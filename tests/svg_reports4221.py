"""Independently count text in downloaded SVGs, including an outline fallback."""
import json
import os
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]

def verify(archive, report):
    assert report['requested']['outlineText']
    assert report['artworkCount'] >= 6
    live = 0
    for item in report['files']:
        xml = archive.read(item['path'])
        try:
            svg = ET.fromstring(xml)
        except ET.ParseError:
            assert item['liveText'] is None
            continue
        count = sum(bool(''.join(node.itertext()).strip()) for node in svg.findall('.//{*}text'))
        assert count == item['liveText'], item['path']
        assert item['cutContour'] == any(node.get('id') == 'CutContour' for node in svg.iter())
        live += bool(count and not item['reference'])
    assert report['liveTextFiles'] == live
    assert report['outlinedText'] == (live == 0 and not report['unverifiedFiles'])
    print(report['artworkCount'], 'artwork files,', live, 'with text,', report['unverifiedFiles'], 'unverified')

with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page(viewport={'width':1440,'height':900})
    page.context.set_offline(True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((root/'index.html').as_uri())
    page.wait_for_selector('#previewMount svg')
    page.evaluate("""async () => {
      await ensureLib('JSZip','vendor/jszip.min.js');
      ui.outlineText = true;
      ui.embedFonts = false;
      ui.cutContour = true;
      for (const [el,v] of [[selStickerRes,'480'],[selCardDpi,'150']]) {
        el.add(new Option(v,v)); el.value=v;
      }
    }""")
    assert page.evaluate("""async () => {
      const zip = new JSZip();
      zip.file('art.svg','<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0L1 1"/></svg>');
      zip.file('proof_sheet/notes.svg','<svg><text>Proof</text></svg>');
      const ok = await inspectReleaseSvgs(zip,{outlineText:true});
      zip.file('font.svg','<svg><style>@font-face{src:url(data:font/woff;base64,QQ==)}</style><text>A</text></svg>');
      const fonts = await inspectReleaseSvgs(zip,{outlineText:true});
      if (fonts.fontDataFiles!==1 || fonts.outlinedText) return false;
      zip.file('bad.svg','<svg>');
      const bad = await inspectReleaseSvgs(zip,{outlineText:true});
      return ok.outlinedText && !bad.outlinedText && bad.unverifiedFiles===1;
    }""")
    for mode in ['actual','fallback','complete']:
        if mode=='fallback':
            page.evaluate("() => { convertSvgTextToOutlines = async svg => svg; }")
        with page.expect_download(timeout=120000) as download:
            page.evaluate('exportCompleteReleaseKit()' if mode=='complete' else 'exportCoordinatedReleaseZip50().then(()=>true)')
        with zipfile.ZipFile(download.value.path()) as archive:
            if mode=='complete':
                report = json.loads(archive.read('svg_preflight.json'))
                assert b'CHECK TYPE' in archive.read('print_specs.txt')
                assert json.loads(archive.read('plate_manifest.json'))[0]['title']
            else:
                manifest = json.loads(archive.read(next(n for n in archive.namelist() if n.endswith('_release_manifest.json'))))
                report = manifest['svgPreflight']
                assert manifest['outlinedText'] == report['outlinedText']
                assert manifest['cutContour'] and report['requested']['cutContour']
                assert all(path in archive.namelist() for path in manifest['files'])
            verify(archive,report)
            if mode!='actual':
                assert report['liveTextFiles'] > 0 and not report['outlinedText']
    assert not errors, errors
    browser.close()
