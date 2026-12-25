"""Expose a narrow test bridge only in a temporary copy of the private bundle."""
from pathlib import Path
from tempfile import TemporaryDirectory

_cache = TemporaryDirectory()
def test_url(path):
    if path.name != "prism_seal_studio_bundled.html":
        return path.as_uri()
    html = path.read_text(encoding="utf-8")
    marker = "    })();\n  </script>"
    assert html.count(marker) == 1
    hooks = """
    Object.defineProperties(window,Object.getOwnPropertyDescriptors({
      get ui(){return ui}, get card(){return card}, get stickers(){return stickers},
      get LOCAL_FONTS(){return LOCAL_FONTS},
      renderOfudaStripSVG, makeOfudaPsdBlob, renderStageNow, setStudioTheme, setActiveCardIndependent, normalizeWhiteMaskLayers,
      buildSerializedStudioPayload, makeCardPrintPdfBlob, makeStickerBackPng, makeStickerBackSvg, exportPromoGif
    }));
    """
    target = Path(_cache.name) / path.name
    target.write_text(html.replace(marker, hooks+marker), encoding="utf-8")
    return target.as_uri()
