'use strict';

// toast helper, png rasterizer, and vector trace wrapper
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  el.classList.remove('translate-y-16', 'opacity-0');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('translate-y-16', 'opacity-0'), 2800);
}

// v41.77 — Restrained hanko stamp confirmation (non-blocking, respects prefers-reduced-motion)
let hankoStampTimer77 = null;
function playHankoStamp77(sealChar = '済', label = '') {
  try {
    let el = document.getElementById('hankoStampOverlay77');
    if (!el) {
      el = document.createElement('div');
      el.id = 'hankoStampOverlay77';
      el.className = 'hanko-stamp-confirm77';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.setAttribute('aria-atomic', 'true');
      el.hidden = true;
      el.innerHTML = '<span class="hanko-stamp-seal77" lang="ja" aria-hidden="true"></span><span class="hanko-stamp-lbl77"></span>';
      document.body.append(el);
    }
    const sealEl = el.querySelector('.hanko-stamp-seal77');
    const lblEl = el.querySelector('.hanko-stamp-lbl77');
    if (sealEl) sealEl.textContent = String(sealChar || '済').slice(0, 2);
    const ja = typeof studioLang !== 'undefined' && studioLang === 'ja';
    const text = label || (sealChar === '保' ? (ja ? '保存完了' : 'Saved') : (ja ? '適用完了' : 'Applied'));
    if (lblEl) lblEl.textContent = text;
    clearTimeout(hankoStampTimer77);
    el.hidden = false;
    el.classList.remove('is-stamping77', 'is-fading77');
    void el.offsetWidth;
    el.classList.add('is-stamping77');
    hankoStampTimer77 = setTimeout(() => {
      el.classList.add('is-fading77');
      hankoStampTimer77 = setTimeout(() => {
        el.hidden = true;
        el.classList.remove('is-stamping77', 'is-fading77');
      }, 220);
    }, 1050);
  } catch {}
}

const WINDOWS_RESERVED_NAMES55 = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

function sanitizeFilenameSlug(input, fallback = 'haku_press', opts = {}) {
  const sep = opts.sep === '-' ? '-' : '_';
  const maxLen = Math.max(12, Math.min(140, Number(opts.maxLen) || 88));
  let s = String(input == null ? '' : input);
  try {
    s = s.normalize('NFC');
  } catch {}
  // Preserve Unicode letters & numbers (kanji, kana, Latin, digits); strip illegal path/control chars
  s = s
    .replace(/[\u0000-\u001f\u007f<>:"/\\|?*]+/g, sep)
    .replace(/[^\p{L}\p{N}_-]+/gu, sep)
    .replace(new RegExp(`[_-]{2,}`, 'g'), sep)
    .replace(/^[._\s-]+|[._\s-]+$/g, '');
  if (opts.lower) s = s.toLowerCase();
  s = Array.from(s).slice(0, maxLen).join('').replace(/^[._\s-]+|[._\s-]+$/g, '');
  if (!s) s = String(fallback || 'haku_press');
  if (WINDOWS_RESERVED_NAMES55.test(s)) s = `${s}${sep}file`;
  return s;
}

function sanitizeDownloadFilename(filename, fallback = 'haku_press_export') {
  let raw = String(filename == null ? '' : filename).trim();
  try {
    raw = raw.normalize('NFC');
  } catch {}
  const m = raw.match(/^(.*?)(\.[a-zA-Z0-9]{1,8})$/);
  const stem = m ? m[1] : raw;
  const ext = m ? m[2].toLowerCase() : '';
  const safeStem = sanitizeFilenameSlug(stem, fallback, { maxLen: 120 });
  return safeStem + ext;
}

function makeUniqueZipPath(usedSet, rawPath) {
  const parts = String(rawPath || 'file.bin')
    .split('/')
    .filter(Boolean);
  const filePart = parts.pop() || 'file.bin';
  const dirParts = parts.map((seg) => sanitizeFilenameSlug(seg, 'folder', { maxLen: 48 }));
  const safeFile = sanitizeDownloadFilename(filePart, 'export');
  const m = safeFile.match(/^(.*?)(\.[a-zA-Z0-9]{1,8})$/);
  const base = m ? m[1] : safeFile;
  const ext = m ? m[2] : '';
  const prefix = dirParts.length ? dirParts.join('/') + '/' : '';
  let candidate = prefix + base + ext;
  let n = 2;
  while (usedSet && usedSet.has(candidate.toLowerCase())) {
    candidate = `${prefix}${base}_${n}${ext}`;
    n++;
  }
  if (usedSet) usedSet.add(candidate.toLowerCase());
  return candidate;
}

function canvasToPngBlobSafe(canvas) {
  return new Promise((resolve, reject) => {
    if (!canvas || !canvas.width || !canvas.height) {
      return reject(new Error('Cannot export empty canvas'));
    }
    try {
      canvas.toBlob((blob) => {
        if (blob && blob.size > 0) return resolve(blob);
        try {
          const dataUrl = canvas.toDataURL('image/png');
          const bin = atob(dataUrl.split(',')[1] || '');
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          resolve(new Blob([bytes], { type: 'image/png' }));
        } catch (e) {
          reject(new Error('Canvas PNG export failed: ' + ((e && e.message) || 'unknown')));
        }
      }, 'image/png');
    } catch (err) {
      reject(err);
    }
  });
}

function downloadBlob(blob, filename) {
  if (!blob || (typeof blob.size === 'number' && blob.size === 0)) {
    throw new Error('Generated export file was empty');
  }
  const safeName = sanitizeDownloadFilename(filename, 'haku_press_export');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Keep object URL alive for 15s so large 3000px PNGs, CMYK PSDs & ZIPs finish writing cleanly
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}

function canNativeShareFile(filename, mime) {
  try {
    if (!navigator.share || !navigator.canShare) return false;
    const probe = new File([new Uint8Array([0])], sanitizeDownloadFilename(filename || 'preview.png'), {
      type: mime || 'image/png',
    });
    return navigator.canShare({ files: [probe] });
  } catch (e) {
    return false;
  }
}

async function shareOrDownloadBlob(blob, filename) {
  if (!blob || (typeof blob.size === 'number' && blob.size === 0)) {
    throw new Error('Generated export file was empty');
  }
  const safeName = sanitizeDownloadFilename(filename, 'haku_press_export');
  try {
    const file = new File([blob], safeName, { type: blob.type || 'image/png' });
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: safeName });
      return true;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return false;
    console.warn('[js/export-print.js]', e);
  }
  downloadBlob(blob, safeName);
  return false;
}

function svgToPngBlob(svgStr, width, height) {
  const w = Math.max(1, Math.round(Number(width) || 0));
  const h = Math.max(1, Math.round(Number(height) || 0));
  if (!svgStr || typeof svgStr !== 'string') {
    return Promise.reject(new Error('SVG markup was empty'));
  }
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    let settled = false;
    let triedDataFallback = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(blobUrl);
      reject(new Error('SVG rasterization timed out'));
    }, 25000);
    const finish = (err, res) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      URL.revokeObjectURL(blobUrl);
      if (err) reject(err);
      else resolve(res);
    };
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return finish(new Error('2D canvas context unavailable'));
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        canvasToPngBlobSafe(canvas).then(
          (pngBlob) => finish(null, pngBlob),
          (err) => finish(err)
        );
      } catch (err) {
        finish(err);
      }
    };
    img.onerror = () => {
      if (!triedDataFallback) {
        triedDataFallback = true;
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
        return;
      }
      finish(new Error('Could not decode SVG for PNG export'));
    };
    img.src = blobUrl;
  });
}

async function traceImageToSvgDataUrl(dataUrl) {
  if (!dataUrl) return null;
  await ensureLib('ImageTracer', 'vendor/imagetracer_v1.2.6.min.js');
  return new Promise((resolve) => {
    if (typeof ImageTracer === 'undefined') return resolve(null);
    try {
      ImageTracer.imageToSVG(
        dataUrl,
        (svgStr) => {
          if (!svgStr) return resolve(null);
          resolve('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr));
        },
        { numberofcolors: 6, ltres: 1, qtres: 1, pathomit: 8, viewbox: true }
      );
    } catch (err) {
      console.warn('ImageTracer failed:', err);
      resolve(null);
    }
  });
}

// sticker, backing card, header card, ofuda, and spot white underbase builders
// choke the white underbase inward by ~0.2mm so white ink never peeks out around the foil
async function makeStickerSvg(idx, idPrefix, opts) {
  const s = stickers[idx];
  const finalOpts = opts && opts.forVectorExport ? { ...opts, includeCutContour: ui.cutContour } : opts;
  let out = renderStickerSVG(s, idPrefix, finalOpts);
  if (ui.outlineText && opts && opts.forVectorExport) out = await convertSvgTextToOutlines(out);
  if (/<text[\s>]/i.test(out)) {
    out = await injectEmbeddedFontsIntoSvg(out, getStickerFontSpecs(s));
  }
  return out;
}

async function makeCardSvg(side, idPrefix, opts) {
  const finalOpts = opts && opts.forVectorExport ? { ...opts, includeCutContour: ui.cutContour } : opts;
  let out =
    side === 'front' ? renderCardFrontSVG(idPrefix, finalOpts) : renderCardBackSVG(idPrefix, finalOpts);
  if (ui.outlineText && opts && opts.forVectorExport) out = await convertSvgTextToOutlines(out);
  if (/<text[\s>]/i.test(out)) {
    out = await injectEmbeddedFontsIntoSvg(out, [
      ...getCardFontSpecs(opts?.plate26),
      ...(opts?.showSleeve ? getStickerFontSpecs(opts.plate26 || stickers[ui.activeIdx]) : []),
    ]);
  }
  return out;
}

async function makeStickerBackSvg(idx, idPrefix, opts) {
  const s = stickers[idx];
  const merged = {
    showPeelSlit: false,
    stockKey: ui.stickerBackStock || 'washi',
    ...(opts || {}),
    ...(opts && opts.forVectorExport ? { includeCutContour: ui.cutContour } : {}),
  };
  let out = renderStickerBackSVG(s, idPrefix, merged);
  if (ui.outlineText && opts && opts.forVectorExport) out = await convertSvgTextToOutlines(out);
  if (/<text[\s>]/i.test(out)) {
    const specs = [
      ...getStickerFontSpecs(s),
      { family: 'Yuji Boku', list: KANJI_FONTS, text: `${s.tategakiText || '怪獣標本'}裏書検箔${card?.rakkanText || ''}${s.jpName29 || ''}` },
      { family: 'Dela Gothic One', list: TITLE_FONTS, text: `${s.titleText || ''}怪獣界のウワサ標本諸元解説非売品` },
    ];
    out = await injectEmbeddedFontsIntoSvg(out, specs);
  }
  return out;
}

async function makeStickerBackPng(idx, res, includeBleedOpt) {
  const includeBleed = typeof includeBleedOpt === 'boolean' ? includeBleedOpt : !!ui.stickerBleed;
  const stMm = getStickerMm();
  const outMm = includeBleed ? stMm + 4 : stMm;
  const px = Math.round((res * outMm) / stMm);
  const svg = await makeStickerBackSvg(idx, `expstb${idx}-`, {
    includeBleed,
    includeGuides: false,
    includeCropMarks: includeBleed && ui.cropMarks,
    widthAttr: `${px}px`,
    heightAttr: `${px}px`,
  });
  return await svgToPngBlob(svg, px, px);
}

function stickerPngPixels68(res, bleed = ui.stickerBleed) {
  const mm = getStickerMm();
  return bleed ? Math.round(res * ((mm + 4) / mm)) : res;
}

async function makeStickerPng(idx, res, includeBleedOpt, transparent = ui.exportTransparent, includeArt = ui.exportArt) {
  const includeBleed = typeof includeBleedOpt === 'boolean' ? includeBleedOpt : !!ui.stickerBleed;
  const px = stickerPngPixels68(res, includeBleed);
  const svg = await makeStickerSvg(idx, `exps${idx}-`, {
    includeBackdrop: !transparent,
    includeGuides: false,
    includeArt,
    includeBleed,
    includeCropMarks: includeBleed && ui.cropMarks,
    widthAttr: `${px}px`,
    heightAttr: `${px}px`,
  });
  return await svgToPngBlob(svg, px, px);
}

async function makeCardPng(side, dpi, includeBleed) {
  const mmW = includeBleed ? 69 : 63;
  const mmH = includeBleed ? 94 : 88;
  const pxW = Math.round((mmW / 25.4) * dpi);
  const pxH = Math.round((mmH / 25.4) * dpi);
  const svg = await makeCardSvg(side, side === 'front' ? 'expcf-' : 'expcb-', {
    includeBleed,
    includeGuides: false,
    includeCropMarks: ui.cropMarks,
    showSleeve: false,
    widthAttr: `${pxW}px`,
    heightAttr: `${pxH}px`,
  });
  return await svgToPngBlob(svg, pxW, pxH);
}

async function makeHeaderCardSvg(idPrefix, opts) {
  if((!opts?.viewMode||opts.viewMode==='flat')&&!opts?.foldedOnly)requireHeader42(opts?.plate26);
  const finalOpts = opts && opts.forVectorExport ? { ...opts, includeCutContour: ui.cutContour } : opts;
  let out = renderHeaderCardSVG(idPrefix, finalOpts);
  if (ui.outlineText && opts && opts.forVectorExport) out = await convertSvgTextToOutlines(out);
  if (/<text[\s>]/i.test(out)) {
    out = await injectEmbeddedFontsIntoSvg(out, [
      ...getCardFontSpecs(opts?.plate26),
      ...(opts?.showSleeve ? getStickerFontSpecs(opts.plate26 || stickers[ui.activeIdx]) : []),
    ]);
  }
  return out;
}

async function makeOfudaStripSvg(idPrefix, opts) {
  const finalOpts = opts && opts.forVectorExport ? { ...opts, includeCutContour: ui.cutContour } : opts;
  let out = renderOfudaStripSVG(idPrefix, finalOpts);
  if (ui.outlineText && opts && opts.forVectorExport) out = await convertSvgTextToOutlines(out);
  if (/<text[\s>]/i.test(out)) {
    out = await injectEmbeddedFontsIntoSvg(out, [
      ...getCardFontSpecs(),
      ...getStickerFontSpecs(stickers[ui.activeIdx]),
    ]);
  }
  return out;
}

async function makeHeaderCardPng(dpi, includeBleed) {
  const dims = getHeaderCardDims();
  const mmW = includeBleed ? dims.w + 6 : dims.w;
  const mmH = includeBleed ? dims.h + 6 : dims.h;
  const pxW = Math.round((mmW / 25.4) * (dpi || 300));
  const pxH = Math.round((mmH / 25.4) * (dpi || 300));
  const svg = await makeHeaderCardSvg('exphcp-', {
    includeGuides: false,
    includeBleed: !!includeBleed,
    includeCropMarks: ui.cropMarks,
    widthAttr: `${pxW}px`,
    heightAttr: `${pxH}px`,
  });
  return await svgToPngBlob(svg, pxW, pxH);
}

async function makeOfudaStripPng(dpi, includeBleed) {
  const od = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };
  const mmW = includeBleed ? od.w + 6 : od.w;
  const mmH = includeBleed ? od.h + 6 : od.h;
  const pxW = Math.round((mmW / 25.4) * (dpi || 300));
  const pxH = Math.round((mmH / 25.4) * (dpi || 300));
  const svg = await makeOfudaStripSvg('expofp-', {
    includeGuides: false,
    includeBleed: !!includeBleed,
    includeCropMarks: ui.cropMarks,
    widthAttr: `${pxW}px`,
    heightAttr: `${pxH}px`,
  });
  return await svgToPngBlob(svg, pxW, pxH);
}

// 2-pass morphological erosion shrinks the white mask cleanly. Supports Solid (100%), Soft (30%), and Foil (0%).
function erodeBinaryMask(mask, px, r) {
  if (r <= 0) return mask;
  const n = px * px;
  const hPass = new Uint8Array(n);
  const tmp = new Int32Array(px);
  for (let y = 0; y < px; y++) {
    const row = y * px;
    let dist = 0;
    for (let x = 0; x < px; x++) {
      dist = mask[row + x] ? dist + 1 : 0;
      tmp[x] = dist;
    }
    dist = 0;
    for (let x = px - 1; x >= 0; x--) {
      dist = mask[row + x] ? dist + 1 : 0;
      hPass[row + x] = Math.min(tmp[x], dist) > r ? 1 : 0;
    }
  }
  const outMask = new Uint8Array(n);
  for (let x = 0; x < px; x++) {
    let dist = 0;
    for (let y = 0; y < px; y++) {
      dist = hPass[y * px + x] ? dist + 1 : 0;
      tmp[y] = dist;
    }
    dist = 0;
    for (let y = px - 1; y >= 0; y--) {
      dist = hPass[y * px + x] ? dist + 1 : 0;
      outMask[y * px + x] = Math.min(tmp[y], dist) > r ? 1 : 0;
    }
  }
  return outMask;
}

async function rasterizeWhiteMaskBits(idx, px, includeBleed, artEnabled, boolLayers, suffix) {
  const svg = await makeStickerSvg(idx, `expwm${idx}${suffix}-`, {
    includeBackdrop: false,
    includeGuides: false,
    includeArt: artEnabled,
    includeBleed,
    layers: { ...boolLayers, whiteProof: true },
    widthAttr: `${px}px`,
    heightAttr: `${px}px`,
  });
  const pngBlob = await svgToPngBlob(svg, px, px);
  const url = URL.createObjectURL(pngBlob);
  try {
    const img = await new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = url;
    });
    const c = document.createElement('canvas');
    c.width = px;
    c.height = px;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, px, px);
    const d = ctx.getImageData(0, 0, px, px).data;
    const n = px * px;
    const mask = new Uint8Array(n);
    for (let i = 0; i < n; i++) mask[i] = d[i * 4 + 3] > 20 ? 1 : 0;
    return mask;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function makeWhiteUnderbaseCanvas(
  idx,
  res,
  chokeMm,
  layersOpt,
  includeBleedOpt,
  artEnabled = ui.exportArt
) {
  const levels = normalizeWhiteMaskLayers(layersOpt || ui.whiteMaskLayers);
  const includeBleed = typeof includeBleedOpt === 'boolean' ? includeBleedOpt : false;
  const stMm = getStickerMm();
  const totalMm = includeBleed ? stMm + 4 : stMm;
  const px = includeBleed ? Math.round(res * (totalMm / stMm)) : res;
  const hasExtras = objects21(stickers[idx]).some((o) => !o.hidden && o.white !== false);
  const hasSolid =
    levels.art >= 80 || levels.title >= 80 || levels.crestBadge >= 80 || levels.border >= 80 || hasExtras;
  const hasSoft =
    (levels.art > 0 && levels.art < 80) ||
    (levels.title > 0 && levels.title < 80) ||
    (levels.crestBadge > 0 && levels.crestBadge < 80) ||
    (levels.border > 0 && levels.border < 80);

  const canvas = document.createElement('canvas');
  canvas.width = px;
  canvas.height = px;
  if (!hasSolid && !hasSoft) return canvas;

  const r = chokeMm > 0 ? Math.max(1, Math.round((chokeMm / totalMm) * px)) : 0;
  let solidMask = null;
  let softMask = null;

  if (hasSolid) {
    const rawSolid = await rasterizeWhiteMaskBits(
      idx,
      px,
      includeBleed,
      artEnabled,
      {
        art: levels.art >= 80,
        title: levels.title >= 80,
        crestBadge: levels.crestBadge >= 80,
        border: levels.border >= 80,
      },
      's'
    );
    solidMask = erodeBinaryMask(rawSolid, px, r);
  }
  if (hasSoft) {
    const rawSoft = await rasterizeWhiteMaskBits(
      idx,
      px,
      includeBleed,
      artEnabled,
      {
        art: levels.art > 0 && levels.art < 80,
        title: levels.title > 0 && levels.title < 80,
        crestBadge: levels.crestBadge > 0 && levels.crestBadge < 80,
        border: levels.border > 0 && levels.border < 80,
      },
      'f'
    );
    softMask = erodeBinaryMask(rawSoft, px, r);
  }

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const imgData = ctx.createImageData(px, px);
  const d = imgData.data;
  const n = px * px;
  for (let i = 0; i < n; i++) {
    const a = solidMask && solidMask[i] ? 255 : softMask && softMask[i] ? 77 : 0;
    if (a) {
      const p = i * 4;
      d[p] = 0;
      d[p + 1] = 0;
      d[p + 2] = 0;
      d[p + 3] = a;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

async function makeWhiteUnderbasePng(idx, res, chokeMm, includeBleedOpt) {
  const includeBleed = typeof includeBleedOpt === 'boolean' ? includeBleedOpt : !!ui.stickerBleed;
  const canvas = await makeWhiteUnderbaseCanvas(idx, res, chokeMm, null, includeBleed);
  return await canvasToPngBlobSafe(canvas);
}

async function makeWhiteUnderbaseSvg(idx, res, chokeMm, layersOpt, includeBleedOpt) {
  const mm = getStickerMm();
  const includeBleed = typeof includeBleedOpt === 'boolean' ? includeBleedOpt : !!ui.stickerBleed;
  const outMm = includeBleed ? mm + 4 : mm;
  const layers = layersOpt || ui.whiteMaskLayers;
  const summary = getWhiteMaskSummary(layers);
  const canvas = await makeWhiteUnderbaseCanvas(idx, res, chokeMm, layers, includeBleed);
  const pngData = canvas.toDataURL('image/png');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${outMm} ${outMm}" width="${outMm}mm" height="${outMm}mm">
    <g id="SpotWhite_Underbase" data-choke-mm="${chokeMm}" data-seal-mm="${mm}" data-bleed-mm="${includeBleed ? 2 : 0}" data-layers="${summary.solidKeys.join(',') || 'none'}">
      <image href="${pngData}" x="0" y="0" width="${outMm}" height="${outMm}" preserveAspectRatio="none"/>
    </g>
  </svg>`;
}

// 1:1 scissor proof sheets (a4 / letter) and pdf-lib press sheets
// always print one test sheet at 100% scale and hold an actual vinyl bag next to it
async function buildHomeProofSheetPages(paperKey) {
  const isLetter = paperKey === 'letter';
  const pageW = isLetter ? 215.9 : 210;
  const pageH = isLetter ? 279.4 : 297;
  const cx = pageW / 2;
  const mm = getStickerMm();
  const cols = 3;
  const sGap = mm >= 60 ? 6 : mm >= 52 ? 8 : 10;
  const rowPitch = mm + sGap + 5;
  const rowW = cols * mm + (cols - 1) * sGap;
  const startX = +(cx - rowW / 2).toFixed(2);

  const cutRect = (x, y, w, h) => {
    const m = 3.2;
    return `<g stroke="#1d1b18" stroke-width="0.18" fill="none">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" stroke-dasharray="1.2,1.2" opacity="0.35"/>
      <path d="M${x - m},${y} H${x - 0.8} M${x},${y - m} V${y - 0.8} M${x + w + 0.8},${y} H${x + w + m} M${x + w},${y - m} V${y - 0.8} M${x - m},${y + h} H${x - 0.8} M${x},${y + h + 0.8} V${y + h + m} M${x + w + 0.8},${y + h} H${x + w + m} M${x + w},${y + h + 0.8} V${y + h + m}"/>
    </g>`;
  };

  const scaleBar = `
    <line x1="${pageW - 66}" y1="${pageH - 12}" x2="${pageW - 16}" y2="${pageH - 12}" stroke="#1d1b18" stroke-width="0.35"/>
    <line x1="${pageW - 66}" y1="${pageH - 13.5}" x2="${pageW - 66}" y2="${pageH - 10.5}" stroke="#1d1b18" stroke-width="0.35"/>
    <line x1="${pageW - 16}" y1="${pageH - 13.5}" x2="${pageW - 16}" y2="${pageH - 10.5}" stroke="#1d1b18" stroke-width="0.35"/>
    <text x="${pageW - 41}" y="${pageH - 7.5}" font-family="Montserrat, sans-serif" font-size="2.2" fill="#1d1b18" text-anchor="middle">50 mm SCALE CHECK BAR</text>`;

  // Paginate stickers across Page 1 (below backing cards) and Continuation Pages (Page 2+)
  const p1StartY = 120;
  const p1AvailH = pageH - 18 - p1StartY;
  const p1Rows = Math.max(1, Math.floor((p1AvailH - mm - 4) / rowPitch) + 1);
  const p1Cap = p1Rows * cols;

  const contStartY = 22;
  const contAvailH = pageH - 18 - contStartY;
  const contRows = Math.max(1, Math.floor((contAvailH - mm - 4) / rowPitch) + 1);
  const contCap = contRows * cols;

  const chunks = [];
  chunks.push(stickers.slice(0, p1Cap));
  for (let off = p1Cap; off < stickers.length; off += contCap) {
    chunks.push(stickers.slice(off, off + contCap));
  }
  const totalPages = chunks.length + 1;

  const frontInner = renderCardFrontSVG('pfcf-', {
    includeBleed: false,
    includeGuides: false,
    showSleeve: false,
    widthAttr: '63',
    heightAttr: '88',
  });
  const backInner = renderCardBackSVG('pfcb-', {
    includeBleed: false,
    includeGuides: false,
    widthAttr: '63',
    heightAttr: '88',
  });
  const cardGap = 12;
  const fx = +(cx - 63 - cardGap / 2).toFixed(2);
  const bx = +(cx + cardGap / 2).toFixed(2);
  const cy = 20;

  const pages = [];
  let globalIdx = 0;

  // Only sticker pages have batches. The packaging page is appended below.
  for (let pIdx = 0; pIdx < chunks.length; pIdx++) {
    const batch = chunks[pIdx];
    const isFirst = pIdx === 0;
    const baseY = isFirst ? p1StartY : contStartY;
    let stickersMarkup = '';
    const pageSpecs = isFirst ? [...getCardFontSpecs()] : [];

    batch.forEach((st, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const sx = +(startX + col * (mm + sGap)).toFixed(2);
      const sy = +(baseY + row * rowPitch).toFixed(2);
      const stInner = renderStickerSVG(st, `pfp${pIdx}st${i}-`, {
        includeBackdrop: !ui.exportTransparent,
        includeGuides: false,
        includeArt: ui.exportArt,
        widthAttr: String(mm),
        heightAttr: String(mm),
      });
      stickersMarkup += `
        <g transform="translate(${sx},${sy})">${stInner}</g>
        ${cutRect(sx, sy, mm, mm)}
        <text x="${(sx + mm / 2).toFixed(2)}" y="${(sy + mm + 3.5).toFixed(2)}" font-family="Montserrat, sans-serif" font-size="2.2" fill="#61594d" text-anchor="middle">${escXml(st.badgePrefix || '')}${escXml(st.badgeNum || globalIdx + 1)} · ${escXml(st.titleText)} (${mm}×${mm}mm)</text>`;
      pageSpecs.push(...getStickerFontSpecs(st));
      globalIdx++;
    });

    const pageTag = totalPages > 1 ? ` · PAGE ${pIdx + 1}/${totalPages}` : '';
    const titleLine = `${card.brandLeft || 'SOFUBI STUDIO'} · 1:1 PROOF SHEET (${isLetter ? 'US LETTER' : 'A4'} · ${mm}mm SEALS${pageTag})`;
    const cardsMarkup = isFirst
      ? `<g transform="translate(${fx},${cy})">${frontInner}</g>${cutRect(fx, cy, 63, 88)}
         <text x="${(fx + 31.5).toFixed(2)}" y="${cy + 92}" font-family="Montserrat, sans-serif" font-size="2.3" fill="#61594d" text-anchor="middle">CARD FRONT (63×88mm TRIM)</text>
         <g transform="translate(${bx},${cy})">${backInner}</g>${cutRect(bx, cy, 63, 88)}
         <text x="${(bx + 31.5).toFixed(2)}" y="${cy + 92}" font-family="Montserrat, sans-serif" font-size="2.3" fill="#61594d" text-anchor="middle">CARD BACK (63×88mm TRIM)</text>`
      : '';

    const rawSheet = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pageW} ${pageH}" width="${pageW}mm" height="${pageH}mm">
      <defs></defs>
      <rect x="0" y="0" width="${pageW}" height="${pageH}" fill="#ffffff"/>
      <text x="${cx}" y="11" font-family="Montserrat, sans-serif" font-weight="700" font-size="3.0" fill="#1d1b18" text-anchor="middle" letter-spacing="0.22">${escXml(titleLine)}</text>
      <line x1="16" y1="14" x2="${pageW - 16}" y2="14" stroke="#9e7f40" stroke-width="0.25"/>
      ${cardsMarkup}
      ${stickersMarkup}
      ${scaleBar}
    </svg>`;

    pages.push(await injectEmbeddedFontsIntoSvg(rawSheet, pageSpecs));
  }

  // Final Page: 1:1 Packaging & Ura-Seal Scissor Proof (Flat Header Card + Ofuda Strip + Active Ura-Seal Back)
  const activeSeal = stickers[ui.activeIdx] || stickers[0];
  const hcD = typeof getHeaderCardDims === 'function' ? getHeaderCardDims() : { w: 100, h: 80 };
  const ofD = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };
  const hcDrawW = Math.min(hcD.w, pageW - 24);
  const hcScale = hcDrawW / hcD.w;
  const hcDrawH = +(hcD.h * hcScale).toFixed(2);
  const hcX = +(cx - hcDrawW / 2).toFixed(2);
  const hcY = 22;

  const hcInner = renderHeaderCardSVG('pfhc-', {
    viewMode: 'flat',
    includeGuides: false,
    includeBleed: false,
    widthAttr: String(hcDrawW),
    heightAttr: String(hcDrawH),
  });
  const hcFoldY = +(hcY + hcDrawH / 2).toFixed(2);
  const hcFoldLine = `<line x1="${(hcX - 3.2).toFixed(2)}" y1="${hcFoldY}" x2="${(hcX + hcDrawW + 3.2).toFixed(2)}" y2="${hcFoldY}" stroke="#d97706" stroke-width="0.24" stroke-dasharray="1.6,1.1"/>`;

  const row2Y = +(hcY + hcDrawH + 14).toFixed(2);
  const availH2 = Math.max(40, pageH - 22 - row2Y);
  const ofScale = Math.min(1, availH2 / ofD.h);
  const ofDrawW = +(ofD.w * ofScale).toFixed(2);
  const ofDrawH = +(ofD.h * ofScale).toFixed(2);
  const gap2 = 16;
  const groupW2 = ofDrawW + gap2 + mm;
  const ofX = +(cx - groupW2 / 2).toFixed(2);
  const ofY = row2Y;
  const backX = +(ofX + ofDrawW + gap2).toFixed(2);
  const backY = row2Y;

  const ofInner = renderOfudaStripSVG('pfof-', {
    includeGuides: false,
    includeBleed: false,
    widthAttr: String(ofDrawW),
    heightAttr: String(ofDrawH),
  });
  const foldPct = Math.max(0, Math.min(75, Number(card?.ofudaFoldPos) || 0));
  const ofFoldLine =
    foldPct > 0
      ? (() => {
          const fy = +(ofY + (ofDrawH * foldPct) / 100).toFixed(2);
          return `<line x1="${(ofX - 3.2).toFixed(2)}" y1="${fy}" x2="${(ofX + ofDrawW + 3.2).toFixed(2)}" y2="${fy}" stroke="#d97706" stroke-width="0.24" stroke-dasharray="1.6,1.1"/>`;
        })()
      : '';

  const uraInner =
    typeof renderStickerBackSVG === 'function'
      ? renderStickerBackSVG(activeSeal, 'pfura-', {
          includeBleed: false,
          includeGuides: false,
          showPeelSlit: ui.stickerBackSlit !== false,
          widthAttr: String(mm),
          heightAttr: String(mm),
        })
      : '';

  const packTitle = `${card.brandLeft || 'SOFUBI STUDIO'} · 1:1 PACKAGING & URA-SEAL PROOF (${isLetter ? 'US LETTER' : 'A4'} · PAGE ${totalPages}/${totalPages})`;
  const hcScaleNote = hcScale < 0.999 ? ' · SCALED TO FIT' : '';
  const ofScaleNote = ofScale < 0.999 ? ' · SCALED TO FIT' : '';
  const packSheet = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pageW} ${pageH}" width="${pageW}mm" height="${pageH}mm">
    <defs></defs>
    <rect x="0" y="0" width="${pageW}" height="${pageH}" fill="#ffffff"/>
    <text x="${cx}" y="11" font-family="Montserrat, sans-serif" font-weight="700" font-size="3.0" fill="#1d1b18" text-anchor="middle" letter-spacing="0.22">${escXml(packTitle)}</text>
    <line x1="16" y1="14" x2="${pageW - 16}" y2="14" stroke="#9e7f40" stroke-width="0.25"/>
    <g transform="translate(${hcX},${hcY})">${hcInner}</g>
    ${cutRect(hcX, hcY, hcDrawW, hcDrawH)}
    ${hcFoldLine}
    <text x="${cx}" y="${(hcY + hcDrawH + 4).toFixed(2)}" font-family="Montserrat, sans-serif" font-size="2.3" fill="#61594d" text-anchor="middle">FLAT BAG HEADER (${hcD.w}×${hcD.h}mm TRIM · CENTER SCORE${hcScaleNote})</text>
    <g transform="translate(${ofX},${ofY})">${ofInner}</g>
    ${cutRect(ofX, ofY, ofDrawW, ofDrawH)}
    ${ofFoldLine}
    <text x="${(ofX + ofDrawW / 2).toFixed(2)}" y="${(ofY + ofDrawH + 4).toFixed(2)}" font-family="Montserrat, sans-serif" font-size="2.2" fill="#61594d" text-anchor="middle">OFUDA STRIP (${ofD.w}×${ofD.h}mm${foldPct ? ` · FOLD ${foldPct}%` : ''}${ofScaleNote})</text>
    ${
      uraInner
        ? `<g transform="translate(${backX},${backY})">${uraInner}</g>
           ${cutRect(backX, backY, mm, mm)}
           <text x="${(backX + mm / 2).toFixed(2)}" y="${(backY + mm + 4).toFixed(2)}" font-family="Montserrat, sans-serif" font-size="2.2" fill="#61594d" text-anchor="middle">URA-SEAL BACK (${mm}×${mm}mm · ${escXml((ui.stickerBackStock || 'washi').toUpperCase())})</text>`
        : ''
    }
    ${scaleBar}
  </svg>`;
  pages.push(await injectEmbeddedFontsIntoSvg(packSheet, [...getCardFontSpecs(activeSeal), ...getStickerFontSpecs(activeSeal)]));

  return pages;
}

async function buildHomeProofSheetSvg(paperKey) {
  const pages = await buildHomeProofSheetPages(paperKey);
  return pages[0];
}

async function printHomeProofSheet(paperKey) {
  const isLetter = paperKey === 'letter';
  const pageSize = isLetter ? 'letter portrait' : 'A4 portrait';
  const wMm = isLetter ? '215.9mm' : '210mm';
  const hMm = isLetter ? '279.4mm' : '297mm';
  toast(`Preparing 1:1 ${isLetter ? 'US Letter' : 'A4'} print sheet…`);
  const pages = await buildHomeProofSheetPages(paperKey);
  const win = window.open('', '_blank', 'width=900,height=1050');
  if (!win) return toast('Pop-up blocked — allow pop-ups or use Download SVG');
  const pagesHtml = pages.map((svg) => `<div class="proof-page">${svg}</div>`).join('\n');
  win.document.open();
  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>1:1 Proof Sheet (${isLetter ? 'US Letter' : 'A4'} · ${pages.length} page${pages.length > 1 ? 's' : ''})</title>
  <style>
    @page { size: ${pageSize}; margin: 0; }
    html, body { margin: 0; padding: 0; background: #fff; }
    .proof-page { page-break-after: always; break-after: page; }
    .proof-page:last-child { page-break-after: auto; break-after: auto; }
    svg { display: block; width: ${wMm}; height: ${hMm}; }
    @media screen {
      body { background: #e6ddd0; display: flex; flex-direction: column; align-items: center; padding: 16px; gap: 14px; font-family: system-ui, sans-serif; }
      .bar { font-size: 12px; color: #1d1b18; background: #faf6ee; border: 1px solid #9e7f40; padding: 6px 12px; }
      svg { box-shadow: 0 4px 16px rgba(0,0,0,0.18); background: #fff; }
    }
    @media print { .bar { display: none; } }
  </style>
</head>
<body>
  <div class="bar">In your print dialog, set Scale to <strong>100% / Actual Size</strong> and Margins to <strong>None</strong>. Verify with the 50 mm bar. (${pages.length} page${pages.length > 1 ? 's' : ''})</div>
  ${pagesHtml}
  <script>window.addEventListener('load', () => setTimeout(() => window.print(), 250));<\/script>
</body>
</html>`);
  win.document.close();
}

async function makeCardPrintPdfBlob(dpi, includeBleed, front, back) {
  await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
  if (typeof PDFLib === 'undefined') {
    toast('pdf-lib library unavailable (check internet connection)');
    return null;
  }
  const mmToPt = (mm) => (mm * 72) / 25.4;
  const mmW = includeBleed ? 69 : 63;
  const mmH = includeBleed ? 94 : 88;
  const ptW = mmToPt(mmW);
  const ptH = mmToPt(mmH);

  const frontBlob = front || await makeCardPng('front', dpi, includeBleed);
  const backBlob = back || await makeCardPng('back', dpi, includeBleed);
  const frontBytes = new Uint8Array(await frontBlob.arrayBuffer());
  const backBytes = new Uint8Array(await backBlob.arrayBuffer());

  const pdfDoc = await PDFLib.PDFDocument.create();
  pdfDoc.setTitle(`${card.brandLeft || 'Sofubi Studio'} — 63×88mm Backing Card`);
  pdfDoc.setCreator('Haku Press Studio');

  const bleedPt = includeBleed ? mmToPt(3) : 0;
  const trimW = mmToPt(63);
  const trimH = mmToPt(88);

  const fImg = await pdfDoc.embedPng(frontBytes);
  const p1 = pdfDoc.addPage([ptW, ptH]);
  setPdfPageBoxes(p1, trimW, trimH, bleedPt);
  p1.drawImage(fImg, { x: 0, y: 0, width: ptW, height: ptH });

  const bImg = await pdfDoc.embedPng(backBytes);
  const p2 = pdfDoc.addPage([ptW, ptH]);
  setPdfPageBoxes(p2, trimW, trimH, bleedPt);
  p2.drawImage(bImg, { x: 0, y: 0, width: ptW, height: ptH });

  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

async function makeHomeProofPdfBlob(paperKey) {
  await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
  if (typeof PDFLib === 'undefined') {
    toast('pdf-lib library unavailable (check internet connection)');
    return null;
  }
  const isLetter = paperKey === 'letter';
  const mmW = isLetter ? 215.9 : 210;
  const mmH = isLetter ? 279.4 : 297;
  const mmToPt = (mm) => (mm * 72) / 25.4;
  const ptW = mmToPt(mmW);
  const ptH = mmToPt(mmH);

  const pxW = Math.round((mmW / 25.4) * 300);
  const pxH = Math.round((mmH / 25.4) * 300);
  const pages = await buildHomeProofSheetPages(paperKey);

  const pdfDoc = await PDFLib.PDFDocument.create();
  pdfDoc.setTitle(
    `${card.brandLeft || 'Sofubi Studio'} — 1:1 Proof Sheet (${isLetter ? 'US Letter' : 'A4'})`
  );
  pdfDoc.setCreator('Haku Press Studio');

  for (const svgStr of pages) {
    const pngBlob = await svgToPngBlob(svgStr, pxW, pxH);
    const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
    const pageImg = await pdfDoc.embedPng(pngBytes);
    const page = pdfDoc.addPage([ptW, ptH]);
    page.drawImage(pageImg, { x: 0, y: 0, width: ptW, height: ptH });
  }

  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

const GANG_PAPER_SIZES = {
  a4: { w: 210, h: 297, label: 'A4' },
  a3: { w: 297, h: 420, label: 'A3' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
};

function getGangPaperSpec(paperKeyOpt) {
  const k = paperKeyOpt || ui.gangPaper || 'a4';
  return GANG_PAPER_SIZES[k] || GANG_PAPER_SIZES.a4;
}

// Keep estimates and the exported front and mirrored grids on the same pitch.
function sealSheetGrid(paper, trimMm, bleed) {
  const cellMm = trimMm + (bleed ? 4 : 0);
  const gapMm = cellMm >= 62 ? 4 : 6;
  const fit = span => Math.max(1, Math.floor((span - 16 + gapMm) / (cellMm + gapMm)));
  return { cellMm, gapMm, cols: fit(paper.w), rows: fit(paper.h) };
}

function cardSheetGrid(paper) {
  return { cols: Math.max(1, Math.floor((paper.w - 12) / 63)), rows: Math.max(1, Math.floor((paper.h - 12) / 88)) };
}

async function makeGangRunCardsPdfBlob(dpi, paperKeyOpt) {
  await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
  if (typeof PDFLib === 'undefined') {
    toast('pdf-lib library unavailable');
    return null;
  }
  const paper = getGangPaperSpec(paperKeyOpt);
  const mmToPt = (mm) => (mm * 72) / 25.4;
  const pageW = mmToPt(paper.w),
    pageH = mmToPt(paper.h);
  const cardW = mmToPt(63),
    cardH = mmToPt(88);
  const {cols, rows} = cardSheetGrid(paper);
  const startX = (pageW - cols * cardW) / 2;
  const startY = (pageH - rows * cardH) / 2;

  const frontBlob = await makeCardPng('front', dpi, false);
  const backBlob = await makeCardPng('back', dpi, false);
  const pdfDoc = await PDFLib.PDFDocument.create();
  pdfDoc.setTitle(
    `${card.brandLeft || 'Sofubi Studio'} — Gang-Run ${paper.label} (${cols * rows} Backing Cards)`
  );

  const fImg = await pdfDoc.embedPng(new Uint8Array(await frontBlob.arrayBuffer()));
  const bImg = await pdfDoc.embedPng(new Uint8Array(await backBlob.arrayBuffer()));

  const drawGridPage = (img) => {
    const page = pdfDoc.addPage([pageW, pageH]);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        page.drawImage(img, {
          x: startX + c * cardW,
          y: startY + r * cardH,
          width: cardW,
          height: cardH,
        });
      }
    }
    const m = mmToPt(4);
    for (let c = 0; c <= cols; c++) {
      const x = startX + c * cardW;
      page.drawLine({ start: { x, y: startY - m }, end: { x, y: startY - 2 }, thickness: 0.4 });
      page.drawLine({
        start: { x, y: startY + rows * cardH + 2 },
        end: { x, y: startY + rows * cardH + m },
        thickness: 0.4,
      });
    }
    for (let r = 0; r <= rows; r++) {
      const y = startY + r * cardH;
      page.drawLine({ start: { x: startX - m, y }, end: { x: startX - 2, y }, thickness: 0.4 });
      page.drawLine({
        start: { x: startX + cols * cardW + 2, y },
        end: { x: startX + cols * cardW + m, y },
        thickness: 0.4,
      });
    }
  };

  drawGridPage(fImg);
  drawGridPage(bImg);
  return new Blob([await pdfDoc.save()], { type: 'application/pdf' });
}

async function makeGangRunStickersPdfBlob(res, includeWhitePageOpt, paperKeyOpt, includeBackPageOpt) {
  await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
  if (typeof PDFLib === 'undefined') {
    toast('pdf-lib library unavailable');
    return null;
  }
  const mm = getStickerMm();
  const includeBleed = !!ui.stickerBleed;
  const includeWhitePage =
    typeof includeWhitePageOpt === 'boolean' ? includeWhitePageOpt : ui.gangStickerWhitePage !== false;
  const includeBackPage =
    typeof includeBackPageOpt === 'boolean' ? includeBackPageOpt : !!ui.gangStickerBackPage;
  const bleedMm = includeBleed ? 2 : 0;
  const drawMm = mm + bleedMm * 2;
  const paper = getGangPaperSpec(paperKeyOpt);
  const mmToPt = (v) => (v * 72) / 25.4;
  const pageW = mmToPt(paper.w),
    pageH = mmToPt(paper.h);
  const trimSz = mmToPt(mm);
  const drawSz = mmToPt(drawMm);
  const bleedPt = mmToPt(bleedMm);
  const {gapMm, cols, rows} = sealSheetGrid(paper, mm, includeBleed);
  const gap = mmToPt(gapMm);
  const gridW = cols * drawSz + (cols - 1) * gap;
  const gridH = rows * drawSz + (rows - 1) * gap;
  const startX = (pageW - gridW) / 2;
  const startY = (pageH - gridH) / 2;

  const pdfDoc = await PDFLib.PDFDocument.create();
  pdfDoc.setTitle(
    `${card.brandLeft || 'Sofubi Studio'} — Gang-Run ${paper.label} (${cols * rows} × ${mm}mm Stickers${includeWhitePage ? ' + Spot White' : ''})`
  );
  const tileRes = res || 1024;
  const jobs = pressJobs(cols * rows);
  if (!jobs.length) {
    toast('Choose a positive quantity for at least one plate');
    return null;
  }
  const needed = new Set(jobs);
  const capacity = cols * rows;
  pdfDoc.setTitle(paper.label + ' / ' + jobs.length + ' seals / ' + mm + ' mm');

  const colorImgs = [];
  for (let i = 0; i < stickers.length; i++) {
    if (!needed.has(i)) continue;
    const pngBlob = await makeStickerPng(i, tileRes, includeBleed);
    colorImgs[i] = await pdfDoc.embedPng(new Uint8Array(await pngBlob.arrayBuffer()));
  }

  const drawSheet = (imgList, batch, mirrorCols = false) => {
    const page = pdfDoc.addPage([pageW, pageH]);
    const m = mmToPt(2.4);
    for (let i = 0; i < batch.length; i++) {
      const rawCol = i % cols;
      const c = mirrorCols ? cols - 1 - rawCol : rawCol;
      const r = rows - 1 - Math.floor(i / cols);
      const x = startX + c * (drawSz + gap);
      const y = startY + r * (drawSz + gap);
      page.drawImage(imgList[batch[i]], { x, y, width: drawSz, height: drawSz });
      // Corner trim marks always align to the exact physical trim box (inset by bleedPt)
      const tx = x + bleedPt;
      const ty = y + bleedPt;
      [
        [tx, ty, -1, -1],
        [tx + trimSz, ty, 1, -1],
        [tx, ty + trimSz, -1, 1],
        [tx + trimSz, ty + trimSz, 1, 1],
      ].forEach(([cx, cy, dx, dy]) => {
        const off = bleedPt + 1;
        page.drawLine({
          start: { x: cx + dx * off, y: cy },
          end: { x: cx + dx * (off + m), y: cy },
          thickness: 0.35,
        });
        page.drawLine({
          start: { x: cx, y: cy + dy * off },
          end: { x: cx, y: cy + dy * (off + m) },
          thickness: 0.35,
        });
      });
    }
    // 4-corner sheet registration crosshairs for CMYK <-> Spot White alignment
    const regOff = mmToPt(8);
    const regR = mmToPt(2.2);
    [
      [regOff, regOff],
      [pageW - regOff, regOff],
      [regOff, pageH - regOff],
      [pageW - regOff, pageH - regOff],
    ].forEach(([rx, ry]) => {
      page.drawCircle({ x: rx, y: ry, size: regR * 0.65, borderWidth: 0.4 });
      page.drawLine({ start: { x: rx - regR, y: ry }, end: { x: rx + regR, y: ry }, thickness: 0.35 });
      page.drawLine({ start: { x: rx, y: ry - regR }, end: { x: rx, y: ry + regR }, thickness: 0.35 });
    });
  };

  const whiteImgs = [];
  if (includeWhitePage) {
    for (let i = 0; i < stickers.length; i++) {
      if (!needed.has(i)) continue;
      const wmBlob = await makeWhiteUnderbasePng(i, tileRes, ui.chokeMm, includeBleed);
      whiteImgs[i] = await pdfDoc.embedPng(new Uint8Array(await wmBlob.arrayBuffer()));
    }
  }
  const backImgs = [];
  if (includeBackPage && typeof makeStickerBackPng === 'function') {
    for (let i = 0; i < stickers.length; i++) {
      if (!needed.has(i)) continue;
      const bkBlob = await makeStickerBackPng(i, tileRes, includeBleed);
      backImgs[i] = await pdfDoc.embedPng(new Uint8Array(await bkBlob.arrayBuffer()));
    }
  }
  for (let pos = 0; pos < jobs.length; pos += capacity) {
    const batch = jobs.slice(pos, pos + capacity);
    drawSheet(colorImgs, batch, false);
    if (includeWhitePage) drawSheet(whiteImgs, batch, false);
    if (includeBackPage && backImgs.length) drawSheet(backImgs, batch, true);
  }

  return new Blob([await pdfDoc.save()], { type: 'application/pdf' });
}

function setPdfPageBoxes(page, trimWpt, trimHpt, bleedPt) {
  const b = Math.max(0, Number(bleedPt) || 0);
  const fullW = trimWpt + b * 2;
  const fullH = trimHpt + b * 2;
  if (typeof page.setMediaBox === 'function') page.setMediaBox(0, 0, fullW, fullH);
  if (typeof page.setBleedBox === 'function') page.setBleedBox(0, 0, fullW, fullH);
  if (typeof page.setTrimBox === 'function') page.setTrimBox(b, b, trimWpt, trimHpt);
}

async function makeSinglePagePdfFromSvg(svgStr, mmW, mmH, dpi, title, bleedMm = 0) {
  await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
  if (typeof PDFLib === 'undefined') {
    toast('pdf-lib library unavailable');
    return null;
  }
  const mmToPt = (mm) => (mm * 72) / 25.4;
  const ptW = mmToPt(mmW),
    ptH = mmToPt(mmH);
  const pxW = Math.round((mmW / 25.4) * (dpi || 300));
  const pxH = Math.round((mmH / 25.4) * (dpi || 300));
  const pngBlob = await svgToPngBlob(svgStr, pxW, pxH);
  const pdfDoc = await PDFLib.PDFDocument.create();
  pdfDoc.setTitle(title || 'Print Sheet');
  pdfDoc.setCreator('Haku Press Studio');
  const img = await pdfDoc.embedPng(new Uint8Array(await pngBlob.arrayBuffer()));
  const page = pdfDoc.addPage([ptW, ptH]);
  const bPt = bleedMm > 0 ? mmToPt(bleedMm) : 0;
  setPdfPageBoxes(page, ptW - bPt * 2, ptH - bPt * 2, bPt);
  page.drawImage(img, { x: 0, y: 0, width: ptW, height: ptH });
  return new Blob([await pdfDoc.save()], { type: 'application/pdf' });
}

async function makeGangRunHeaderCardsPdfBlob(dpi, includeBleed, paperKeyOpt) {
  await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
  if (typeof PDFLib === 'undefined') {
    toast('pdf-lib library unavailable');
    return null;
  }
  const dims = getHeaderCardDims();
  const bleedMm = includeBleed ? 3 : 0;
  const drawW = dims.w + bleedMm * 2;
  const drawH = dims.h + bleedMm * 2;
  const mmToPt = (v) => (v * 72) / 25.4;
  const gapMm = 6;
  const marginMm = 10;

  const fitCount = (pw, ph) => {
    const cols = Math.max(1, Math.floor((pw - marginMm * 2 + gapMm) / (drawW + gapMm)));
    const rows = Math.max(1, Math.floor((ph - marginMm * 2 + gapMm) / (drawH + gapMm)));
    return { pw, ph, cols, rows, total: cols * rows };
  };
  const paper = getGangPaperSpec(paperKeyOpt);
  const port = fitCount(paper.w, paper.h);
  const land = fitCount(paper.h, paper.w);
  const best = land.total > port.total ? land : port;

  const pageW = mmToPt(best.pw),
    pageH = mmToPt(best.ph);
  const cardW = mmToPt(drawW),
    cardH = mmToPt(drawH);
  const trimW = mmToPt(dims.w),
    trimH = mmToPt(dims.h);
  const bleedPt = mmToPt(bleedMm);
  const gapPt = mmToPt(gapMm);
  const gridW = best.cols * cardW + (best.cols - 1) * gapPt;
  const gridH = best.rows * cardH + (best.rows - 1) * gapPt;
  const startX = (pageW - gridW) / 2;
  const startY = (pageH - gridH) / 2;

  const pdfDoc = await PDFLib.PDFDocument.create();
  pdfDoc.setTitle(
    `${card.brandLeft || 'Sofubi Studio'} — Gang-Run ${paper.label} (${best.total} × ${dims.w}×${dims.h}mm Header Cards)`
  );
  const page = pdfDoc.addPage([pageW, pageH]);

  const pxW = Math.round((drawW / 25.4) * (dpi || 300));
  const pxH = Math.round((drawH / 25.4) * (dpi || 300));
  const svg = await makeHeaderCardSvg('ganghc-', {
    includeGuides: false,
    includeBleed: !!includeBleed,
    includeCropMarks: false,
    widthAttr: `${pxW}px`,
    heightAttr: `${pxH}px`,
  });
  const pngBlob = await svgToPngBlob(svg, pxW, pxH);
  const img = await pdfDoc.embedPng(new Uint8Array(await pngBlob.arrayBuffer()));

  const m = mmToPt(2.5);
  for (let r = 0; r < best.rows; r++) {
    for (let c = 0; c < best.cols; c++) {
      const x = startX + c * (cardW + gapPt);
      const y = startY + (best.rows - 1 - r) * (cardH + gapPt);
      page.drawImage(img, { x, y, width: cardW, height: cardH });
      const tx = x + bleedPt,
        ty = y + bleedPt;
      const off = bleedPt + 1;
      [
        [tx, ty, -1, -1],
        [tx + trimW, ty, 1, -1],
        [tx, ty + trimH, -1, 1],
        [tx + trimW, ty + trimH, 1, 1],
      ].forEach(([cx, cy, dx, dy]) => {
        page.drawLine({
          start: { x: cx + dx * off, y: cy },
          end: { x: cx + dx * (off + m), y: cy },
          thickness: 0.35,
        });
        page.drawLine({
          start: { x: cx, y: cy + dy * off },
          end: { x: cx, y: cy + dy * (off + m) },
          thickness: 0.35,
        });
      });
      const foldY = ty + trimH / 2;
      page.drawLine({
        start: { x: tx - off - m, y: foldY },
        end: { x: tx - off, y: foldY },
        thickness: 0.4,
        dashArray: [2, 1.5],
      });
      page.drawLine({
        start: { x: tx + trimW + off, y: foldY },
        end: { x: tx + trimW + off + m, y: foldY },
        thickness: 0.4,
        dashArray: [2, 1.5],
      });
    }
  }
  return new Blob([await pdfDoc.save()], { type: 'application/pdf' });
}


// Standalone mirrored Ura-Seal liner back gang-run sheet matching the front seal grid (v40.76)
async function makeGangRunStickerBacksPdfBlob(res, paperKeyOpt) {
  await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
  if (typeof PDFLib === 'undefined') {
    toast('pdf-lib library unavailable');
    return null;
  }
  const mm = getStickerMm();
  const includeBleed = !!ui.stickerBleed;
  const bleedMm = includeBleed ? 2 : 0;
  const drawMm = mm + bleedMm * 2;
  const paper = getGangPaperSpec(paperKeyOpt);
  const mmToPt = (v) => (v * 72) / 25.4;
  const pageW = mmToPt(paper.w),
    pageH = mmToPt(paper.h);
  const trimSz = mmToPt(mm);
  const drawSz = mmToPt(drawMm);
  const bleedPt = mmToPt(bleedMm);
  const {gapMm, cols, rows} = sealSheetGrid(paper, mm, includeBleed);
  const gap = mmToPt(gapMm);
  const gridW = cols * drawSz + (cols - 1) * gap;
  const gridH = rows * drawSz + (rows - 1) * gap;
  const startX = (pageW - gridW) / 2;
  const startY = (pageH - gridH) / 2;
  const capacity = cols * rows;
  const jobs = pressJobs(capacity);
  if (!jobs.length) {
    toast('Choose a positive quantity for at least one plate');
    return null;
  }
  const needed = new Set(jobs);
  const pdfDoc = await PDFLib.PDFDocument.create();
  pdfDoc.setTitle(`${card.brandLeft || 'Sofubi Studio'} — Mirrored Ura-Seal Backs ${paper.label} (${mm}mm)`);
  const tileRes = res || 1024;
  const backImgs = [];
  for (let i = 0; i < stickers.length; i++) {
    if (!needed.has(i)) continue;
    const bkBlob = await makeStickerBackPng(i, tileRes, includeBleed);
    backImgs[i] = await pdfDoc.embedPng(new Uint8Array(await bkBlob.arrayBuffer()));
  }
  const m = mmToPt(2.4);
  for (let pos = 0; pos < jobs.length; pos += capacity) {
    const batch = jobs.slice(pos, pos + capacity);
    const page = pdfDoc.addPage([pageW, pageH]);
    for (let i = 0; i < batch.length; i++) {
      const c = cols - 1 - (i % cols);
      const r = rows - 1 - Math.floor(i / cols);
      const x = startX + c * (drawSz + gap);
      const y = startY + r * (drawSz + gap);
      page.drawImage(backImgs[batch[i]], { x, y, width: drawSz, height: drawSz });
      const tx = x + bleedPt;
      const ty = y + bleedPt;
      const off = bleedPt + 1;
      [
        [tx, ty, -1, -1],
        [tx + trimSz, ty, 1, -1],
        [tx, ty + trimSz, -1, 1],
        [tx + trimSz, ty + trimSz, 1, 1],
      ].forEach(([cx, cy, dx, dy]) => {
        page.drawLine({ start: { x: cx + dx * off, y: cy }, end: { x: cx + dx * (off + m), y: cy }, thickness: 0.35 });
        page.drawLine({ start: { x: cx, y: cy + dy * off }, end: { x: cx, y: cy + dy * (off + m) }, thickness: 0.35 });
      });
    }
    const regOff = mmToPt(8);
    const regR = mmToPt(2.2);
    [
      [regOff, regOff],
      [pageW - regOff, regOff],
      [regOff, pageH - regOff],
      [pageW - regOff, pageH - regOff],
    ].forEach(([rx, ry]) => {
      page.drawCircle({ x: rx, y: ry, size: regR * 0.65, borderWidth: 0.4 });
      page.drawLine({ start: { x: rx - regR, y: ry }, end: { x: rx + regR, y: ry }, thickness: 0.35 });
      page.drawLine({ start: { x: rx, y: ry - regR }, end: { x: rx, y: ry + regR }, thickness: 0.35 });
    });
  }
  return new Blob([await pdfDoc.save()], { type: 'application/pdf' });
}

// Multi-up gang-run press sheet PDF for Ofuda & Senjafuda strips with trim marks & fold ticks (v40.76)
function ofudaSheetGrid(paper, includeBleed) {
  const dims = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };
  const bleedMm = includeBleed ? 3 : 0;
  const drawW = dims.w + bleedMm * 2;
  const drawH = dims.h + bleedMm * 2;
  const gapMm = 5;
  const marginMm = 9;
  const fitCount = (pw, ph) => {
    const cols = Math.max(1, Math.floor((pw - marginMm * 2 + gapMm) / (drawW + gapMm)));
    const rows = Math.max(1, Math.floor((ph - marginMm * 2 + gapMm) / (drawH + gapMm)));
    return { pw, ph, cols, rows, total: cols * rows };
  };
  const port = fitCount(paper.w, paper.h);
  const land = fitCount(paper.h, paper.w);
  const best = land.total > port.total ? land : port;
  return {dims, bleedMm, drawW, drawH, gapMm, marginMm, best};
}

async function makeGangRunOfudaPdfBlob(dpi, includeBleed, paperKeyOpt) {
  await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
  if (typeof PDFLib === 'undefined') {
    toast('pdf-lib library unavailable');
    return null;
  }
  const paper = getGangPaperSpec(paperKeyOpt);
  const {dims, bleedMm, drawW, drawH, gapMm, marginMm, best} = ofudaSheetGrid(paper, includeBleed);
  const mmToPt = (v) => (v * 72) / 25.4;
  const pageW = mmToPt(best.pw),
    pageH = mmToPt(best.ph);
  const stripW = mmToPt(drawW),
    stripH = mmToPt(drawH);
  const trimW = mmToPt(dims.w),
    trimH = mmToPt(dims.h);
  const bleedPt = mmToPt(bleedMm);
  const gapPt = mmToPt(gapMm);
  const gridW = best.cols * stripW + (best.cols - 1) * gapPt;
  const gridH = best.rows * stripH + (best.rows - 1) * gapPt;
  const startX = (pageW - gridW) / 2;
  const startY = (pageH - gridH) / 2;

  const pdfDoc = await PDFLib.PDFDocument.create();
  pdfDoc.setTitle(
    `${card.brandLeft || 'Sofubi Studio'} — Gang-Run ${paper.label} (${best.total} × ${dims.w}×${dims.h}mm Ofuda Strips)`
  );
  const page = pdfDoc.addPage([pageW, pageH]);
  const pxW = Math.round((drawW / 25.4) * (dpi || 300));
  const pxH = Math.round((drawH / 25.4) * (dpi || 300));
  const svg = await makeOfudaStripSvg('gangof-', {
    includeGuides: false,
    includeBleed: !!includeBleed,
    includeCropMarks: false,
    widthAttr: `${pxW}px`,
    heightAttr: `${pxH}px`,
  });
  const pngBlob = await svgToPngBlob(svg, pxW, pxH);
  const img = await pdfDoc.embedPng(new Uint8Array(await pngBlob.arrayBuffer()));

  const foldPct = Math.max(0, Math.min(75, Number(card.ofudaFoldPos) || 0));
  const m = mmToPt(2.2);
  for (let r = 0; r < best.rows; r++) {
    for (let c = 0; c < best.cols; c++) {
      const x = startX + c * (stripW + gapPt);
      const y = startY + (best.rows - 1 - r) * (stripH + gapPt);
      page.drawImage(img, { x, y, width: stripW, height: stripH });
      const tx = x + bleedPt,
        ty = y + bleedPt;
      const off = bleedPt + 0.8;
      [
        [tx, ty, -1, -1],
        [tx + trimW, ty, 1, -1],
        [tx, ty + trimH, -1, 1],
        [tx + trimW, ty + trimH, 1, 1],
      ].forEach(([cx, cy, dx, dy]) => {
        page.drawLine({ start: { x: cx + dx * off, y: cy }, end: { x: cx + dx * (off + m), y: cy }, thickness: 0.35 });
        page.drawLine({ start: { x: cx, y: cy + dy * off }, end: { x: cx, y: cy + dy * (off + m) }, thickness: 0.35 });
      });
      if (foldPct > 0) {
        // PDF y grows upward from bottom of trim box
        const foldY = ty + trimH * (1 - foldPct / 100);
        page.drawLine({
          start: { x: tx - off - m, y: foldY },
          end: { x: tx - off, y: foldY },
          thickness: 0.4,
          dashArray: [2, 1.5],
        });
        page.drawLine({
          start: { x: tx + trimW + off, y: foldY },
          end: { x: tx + trimW + off + m, y: foldY },
          thickness: 0.4,
          dashArray: [2, 1.5],
        });
      }
    }
  }
  return new Blob([await pdfDoc.save()], { type: 'application/pdf' });
}
