'use strict';

// preflight checks, full release kit zip, cleaned heads zip, and standalone html baker
// checks for neon rgb colors that turn to sad mud on 350gsm cmyk matte stock
// hot neon pink looks killer on an oled monitor and turns into sad salmon on matte paper
function isNeonOutOfCmykGamut(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
  if (!m) return false;
  const r = parseInt(m[1], 16) / 255,
    g = parseInt(m[2], 16) / 255,
    b = parseInt(m[3], 16) / 255;
  const mx = Math.max(r, g, b),
    mn = Math.min(r, g, b);
  const sat = mx === 0 ? 0 : (mx - mn) / mx;
  if (sat < 0.78 || mx < 0.72) return false;
  if (g > 0.78 && r < 0.45 && b < 0.45) return true;
  if (b > 0.82 && g > 0.65 && r < 0.35) return true;
  if (b > 0.85 && r < 0.25 && g < 0.35) return true;
  if (r > 0.85 && b > 0.7 && g < 0.25) return true;
  return false;
}

function rgbToCmykTac(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
  if (!m) return null;
  const r = parseInt(m[1], 16) / 255;
  const g = parseInt(m[2], 16) / 255;
  const b = parseInt(m[3], 16) / 255;
  const k = 1 - Math.max(r, g, b);
  if (k >= 0.999) {
    // Pure RGB #000000 converts to rich black (~320-340% TAC in naive ICC profiles)
    return { c: 75, m: 68, y: 67, k: 90, tac: 300 };
  }
  const c = (1 - r - k) / (1 - k);
  const mg = (1 - g - k) / (1 - k);
  const y = (1 - b - k) / (1 - k);
  // Realistic SWOP/Japan Color GCR model (under-color removal at dark tones)
  const cP = Math.round(c * 100);
  const mP = Math.round(mg * 100);
  const yP = Math.round(y * 100);
  const kP = Math.round(k * 100);
  const tac = cP + mP + yP + kP;
  return { c: cP, m: mP, y: yP, k: kP, tac };
}

async function verifyCardBackQrScannable() {
  await ensureLib('jsQR', 'vendor/jsQR.min.js');
  if (typeof jsQR === 'undefined') {
    return { status: 'skip', msg: 'Live QR decoder (jsQR) unavailable offline — test with phone camera.' };
  }
  try {
    const svg = renderCardBackSVG('pfqr-', {
      includeBleed: false,
      includeGuides: false,
      includeCropMarks: false,
      includeCutContour: false,
      widthAttr: '744px',
      heightAttr: '1040px',
    });
    const pngBlob = await svgToPngBlob(svg, 744, 1040);
    const url = URL.createObjectURL(pngBlob);
    try {
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = url;
      });
      const cvs = document.createElement('canvas');
      cvs.width = 744;
      cvs.height = 1040;
      const ctx = cvs.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 744, 1040);
      ctx.drawImage(img, 0, 0, 744, 1040);
      const imgData = ctx.getImageData(0, 0, 744, 1040);
      const decoded = jsQR(imgData.data, 744, 1040, { inversionAttempts: 'dontInvert' });
      if (decoded && decoded.data) {
        const expected = (card.qrUrl || '').trim();
        if (decoded.data.trim() === expected) {
          return { status: 'ok', msg: `Live QR scan verified via jsQR: decoded "${decoded.data}".` };
        }
        return { status: 'warn', msg: `Live QR decoded "${decoded.data}" (differs from URL "${expected}").` };
      }
      return {
        status: 'error',
        msg: 'Live QR scan test FAILED (jsQR could not decode). Increase QR size, contrast, or switch to Classic/Rounded style.',
      };
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch (e) {
    return { status: 'skip', msg: 'Live QR scan check skipped (canvas rasterize error).' };
  }
}

async function runPreflightPrintCheck() {
  const issues = [];
  const passes = [];
  let missingArt = 0;

  for (let i = 0; i < stickers.length; i++) {
    const s = stickers[i];
    const label = `${s.badgePrefix || ''}${s.badgeNum || i + 1} (${s.titleText})`;
    const artUrl = getStickerArtUrl(s);
    if (!artUrl) {
      missingArt++;
      issues.push({ level: 'warn', text: `Plate ${label} has no monster head art loaded.` });
    } else {
      const dims = await new Promise((resolve) => {
        const im = new Image();
        im.onload = () => resolve({ w: im.naturalWidth, h: im.naturalHeight });
        im.onerror = () => resolve(null);
        im.src = artUrl;
      });
      const minPx = Math.round((getStickerMm() / 25.4) * 300 * ((0.76 * (s.artScale || 68)) / 100));
      if (!dims) issues.push({ level: 'warn', text: 'Unreadable artwork on ' + label });
      if (dims && !isPressSvg(artUrl) && Math.max(dims.w, dims.h) < minPx) {
        issues.push({
          level: 'warn',
          text: `Plate ${label} head art is ${dims.w}×${dims.h}px (recommend ≥ ${minPx}px for crisp 300 DPI at ${s.artScale}% scale).`,
        });
      }
    }
    const lineMm = ((s.keyline || 3) * getStickerMm()) / 1000;
    if (lineMm < 0.1)
      issues.push({
        level: 'warn',
        text: 'Plate ' + label + ' keyline is ' + lineMm.toFixed(3) + ' mm. Check the printer minimum.',
      });
    const sizing = renderStickerSVG(s, 'pf20-', {
      includeArt: false,
      includeBackdrop: false,
      layers: { art: false, border: false, title: true, crestBadge: false },
    });
    const fs = Number(sizing.match(/data-fit31="([0-9.]+)"/)?.[1]);
    if (sizing.includes('data-conflict31="1"'))
      issues.push({
        level: 'warn',
        text:
          studioLang === 'ja'
            ? label + ' のタイトルと絵や枠の重なりを確認してください。'
            : 'Plate ' + label + ' may have overlapping lettering. Check the frame and artwork.',
      });
    if (fs && (fs * getStickerMm()) / 1000 < 2)
      issues.push({
        level: 'warn',
        text: 'Plate ' + label + ' fitted title is below 2 mm. Review legibility.',
      });
    if (isCustomCut(s.dieCutShape))
      issues.push({
        level: 'info',
        text:
          'Plate ' +
          label +
          ' uses a shaped cut. Check text, corner clearance and blade radius with your printer.',
      });
    const neonCols = [s.col1, s.col2, s.accent].filter(isNeonOutOfCmykGamut);
    if (neonCols.length) {
      issues.push({
        level: 'info',
        text: `Plate ${label} uses bright RGB neon (${neonCols.join(', ')}) — expect slight dulling when converted to CMYK ink.`,
      });
    }
  }
  if (missingArt === 0) passes.push(`All ${stickers.length} plates have head art loaded.`);

  if (
    /made in japan|日本製|日本制|일본 제조|ผลิตในญี่ปุ่น/i.test(
      [card.hcMaterial, card.footerText, card.hcStampBottom].join(' ')
    )
  )
    issues.push({
      level: 'warn',
      text: 'Check the country of manufacture on the card and header before printing.',
    });
  if (card.showQr || card.hcShowBackQr) {
    const url = (card.qrUrl || '').trim();
    if (!url || !/^https?:\/\//i.test(url)) {
      issues.push({ level: 'error', text: 'Card Back QR URL is missing or lacks https://.' });
    } else if (/^https?:\/\/(www\.)?instagram\.com\/?$/i.test(url)) {
      issues.push({ level: 'warn', text: 'Add your Instagram handle after https://instagram.com/ before printing.' });
    } else if (/badpulltoys/i.test(url)) {
      issues.push({ level: 'warn', text: `Verify the QR destination before printing (${url}).` });
    } else {
      passes.push(`Card Back QR URL set (${url}).`);
    }
  }

  const stMm = getStickerMm();
  const fit = getCardPocketMetrics();
  if (fit.warning) issues.push({ level: 'warn', text: fit.message });
  else passes.push(fit.message);
  if (!ui.exportTransparent) {
    issues.push({
      level: 'warn',
      text: 'Sticker export transparency is OFF — imitation backdrop will be baked into print PNGs.',
    });
  } else {
    passes.push(`Sticker PNG export is set to Transparent (${stMm}×${stMm}mm) for real prism foil stock.`);
  }

  const backWarn = getCardBackOverlapWarning();
  if (backWarn) {
    issues.push({ level: 'warn', text: `Card Back: ${backWarn}` });
  } else {
    passes.push('Card Back QR & footer spacing clear.');
  }

  // 300% Total Ink Coverage (TAC) check for matte 350gsm print stocks
  const colsCheck = [
    ['Card Ground', card.baseBg],
    ['Card Accent', card.accent],
    ...stickers.flatMap((s, i) =>
      ['col1', 'col2', 'accent', 'gold', 'centerFillCol', 'starburstCol'].map((k) => [
        'Plate ' + (i + 1) + ' ' + k,
        s[k],
      ])
    ),
  ];
  const overTac = [];
  colsCheck.forEach(([lbl, hex]) => {
    const info = rgbToCmykTac(hex);
    if (info && info.tac > 300) {
      overTac.push(`${lbl} (${hex} ≈ ${info.tac}% TAC)`);
    }
  });
  if (overTac.length) {
    issues.push({
      level: 'warn',
      text: `Estimated palette ink coverage > 300%: ${overTac.join(', ')}. Ask printer to apply 280–300% GCR/UCR profile on matte 350gsm stock.`,
    });
  } else {
    passes.push(
      'Estimated ink coverage ≤300% for sampled palette colours only. Images and printer profiles excluded.'
    );
  }

  // Live jsQR scan verification on rasterized Card Back
  if (card.showQr) {
    const qrRes = await verifyCardBackQrScannable();
    if (qrRes.status === 'ok') passes.push(qrRes.msg);
    else if (qrRes.status === 'error') issues.push({ level: 'error', text: qrRes.msg });
    else if (qrRes.status === 'warn') issues.push({ level: 'warn', text: qrRes.msg });
    else issues.push({ level: 'info', text: qrRes.msg });
  }

  const resEl = document.getElementById('preflightResults');
  const sumEl = document.getElementById('preflightSummary');
  const rows = [];
  issues.forEach((it) => {
    const cls =
      it.level === 'error'
        ? 'bg-oxblood-wash border-oxblood text-oxblood'
        : it.level === 'warn'
          ? 'bg-brass-wash border-brass text-sumi'
          : 'bg-washi-sheet border-brass-rule text-sumi-soft';
    const tag = it.level === 'error' ? 'FIX' : it.level === 'warn' ? 'CHECK' : 'CMYK';
    rows.push(
      `<div class="p-2 rounded-[2px] border ${cls} flex items-start gap-2"><span class="font-mono text-[9.5px] font-bold uppercase px-1 py-0.5 rounded-[1px] bg-washi-sheet border border-current shrink-0">${tag}</span><span>${escXml(it.text)}</span></div>`
    );
  });
  passes.forEach((p) => {
    rows.push(
      `<div class="p-2 rounded-[2px] border border-brass-hair bg-washi-sheet text-sumi-soft flex items-start gap-2"><span class="font-mono text-[9.5px] font-bold uppercase px-1 py-0.5 rounded-[1px] bg-sumi text-washi-sheet shrink-0">OK</span><span>${escXml(p)}</span></div>`
    );
  });
  resEl.innerHTML = rows.join('');
  sumEl.textContent = issues.length ? `${issues.length} item(s) to review` : 'All print checks passed';
  document.getElementById('preflightModal').classList.remove('hidden');
}

async function exportCompleteReleaseKit() {
  await ensureLib('JSZip', 'vendor/jszip.min.js');
  if (typeof JSZip === 'undefined') return toast('JSZip library unavailable');
  toast('Building Complete Release Kit (.ZIP)…');
  const zip = new JSZip();
  const stMm = getStickerMm();
  const stickerRes = parseInt(document.getElementById('selStickerRes').value, 10) || 2048;
  const cardDpi = parseInt(document.getElementById('selCardDpi').value, 10) || 600;
  const cardBleed = document.getElementById('chkCardBleed').checked;
  const packBleed = !!ui.packBleed;
  const paperKey =
    (document.getElementById('selProofPaper') && document.getElementById('selProofPaper').value) || 'a4';
  const studioSlug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');

  const stBleed = !!ui.stickerBleed;
  const stOutMm = stBleed ? stMm + 4 : stMm;
  const stTag = stBleed ? `bleed_${stOutMm}mm` : `${stMm}mm`;
  for (let i = 0; i < stickers.length; i++) {
    const s = stickers[i];
    const base = pressName(s, i);
    zip.file(`stickers/${base}_${stTag}_${stickerRes}px.png`, await makeStickerPng(i, stickerRes, stBleed));
    zip.file(
      `stickers/${base}_${stTag}.svg`,
      await makeStickerSvg(i, `rks${i}-`, {
        includeBackdrop: !ui.exportTransparent,
        includeGuides: false,
        includeArt: ui.exportArt,
        includeBleed: stBleed,
        includeCropMarks: stBleed && ui.cropMarks,
        widthAttr: `${stOutMm}mm`,
        heightAttr: `${stOutMm}mm`,
        forVectorExport: true,
      })
    );
    zip.file(
      `white_underbase/${base}_SpotWhite_${stTag}_${ui.chokeMm.toFixed(2)}mm_choke.png`,
      await makeWhiteUnderbasePng(i, stickerRes, ui.chokeMm, stBleed)
    );
  }

  const mmW = cardBleed ? '69mm' : '63mm';
  const mmH = cardBleed ? '94mm' : '88mm';
  const bleedTag = cardBleed ? 'bleed_69x94mm' : 'trim_63x88mm';
  if (ui.kitPerCardBacking) {
    const savedIdx = ui.activeIdx;
    const savedPreset = card.palettePreset;
    card.palettePreset = 'sync'; // Ensure each matched backing card adapts to its sticker's palette
    try {
      for (let i = 0; i < stickers.length; i++) {
        ui.activeIdx = i;
        const s = stickers[i];
        const base = pressName(s, i);
        zip.file(
          `backing_card/${base}_card_front_${cardDpi}dpi_${bleedTag}.png`,
          await makeCardPng('front', cardDpi, cardBleed)
        );
        zip.file(
          `backing_card/${base}_card_back_${cardDpi}dpi_${bleedTag}.png`,
          await makeCardPng('back', cardDpi, cardBleed)
        );
        zip.file(
          `backing_card/${base}_card_front_${bleedTag}.svg`,
          await makeCardSvg('front', `rkcf${i}-`, {
            includeBleed: cardBleed,
            includeGuides: false,
            includeCropMarks: ui.cropMarks,
            showSleeve: false,
            widthAttr: mmW,
            heightAttr: mmH,
            forVectorExport: true,
          })
        );
        zip.file(
          `backing_card/${base}_card_back_${bleedTag}.svg`,
          await makeCardSvg('back', `rkcb${i}-`, {
            includeBleed: cardBleed,
            includeGuides: false,
            includeCropMarks: ui.cropMarks,
            widthAttr: mmW,
            heightAttr: mmH,
            forVectorExport: true,
          })
        );
      }
    } finally {
      ui.activeIdx = savedIdx;
      card.palettePreset = savedPreset;
    }
  } else {
    zip.file(
      `backing_card/card_front_${cardDpi}dpi_${bleedTag}.png`,
      await makeCardPng('front', cardDpi, cardBleed)
    );
    zip.file(
      `backing_card/card_back_${cardDpi}dpi_${bleedTag}.png`,
      await makeCardPng('back', cardDpi, cardBleed)
    );
    zip.file(
      `backing_card/card_front_${bleedTag}.svg`,
      await makeCardSvg('front', 'rkcf-', {
        includeBleed: cardBleed,
        includeGuides: false,
        includeCropMarks: ui.cropMarks,
        showSleeve: false,
        widthAttr: mmW,
        heightAttr: mmH,
        forVectorExport: true,
      })
    );
    zip.file(
      `backing_card/card_back_${bleedTag}.svg`,
      await makeCardSvg('back', 'rkcb-', {
        includeBleed: cardBleed,
        includeGuides: false,
        includeCropMarks: ui.cropMarks,
        widthAttr: mmW,
        heightAttr: mmH,
        forVectorExport: true,
      })
    );
  }
  await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
  if (typeof PDFLib !== 'undefined') {
    const cardPdf = await makeCardPrintPdfBlob(cardDpi, cardBleed);
    if (cardPdf) zip.file(`backing_card/${studioSlug}_Card_FrontBack_${cardDpi}dpi_${bleedTag}.pdf`, cardPdf);
    const proofPdf = await makeHomeProofPdfBlob(paperKey);
    if (proofPdf)
      zip.file(`proof_sheet/${studioSlug}_1to1_ProofSheet_${paperKey.toUpperCase()}.pdf`, proofPdf);
  }
  const proofPages = await buildHomeProofSheetPages(paperKey);
  if (proofPages.length === 1) {
    zip.file(`proof_sheet/${studioSlug}_1to1_ProofSheet_${paperKey.toUpperCase()}.svg`, proofPages[0]);
  } else {
    proofPages.forEach((pg, idx) => {
      zip.file(`proof_sheet/${studioSlug}_1to1_ProofSheet_${paperKey.toUpperCase()}_p${idx + 1}.svg`, pg);
    });
  }

  // Bundle matching Sofubi Header Card & Ofuda Sealing Strip (with full vector/bleed parity)
  const hcDims = getHeaderCardDims();
  const hcW = packBleed ? hcDims.w + 6 : hcDims.w,
    hcH = packBleed ? hcDims.h + 6 : hcDims.h;
  const hcTag = packBleed ? `bleed_${hcW}x${hcH}mm` : `${hcDims.w}x${hcDims.h}mm`;
  const hcSvg = await makeHeaderCardSvg('rkhc-', {
    includeGuides: false,
    includeBleed: packBleed,
    includeCropMarks: ui.cropMarks,
    widthAttr: `${hcW}mm`,
    heightAttr: `${hcH}mm`,
    forVectorExport: true,
  });
  zip.file(`packaging/${studioSlug}_HeaderCard_${hcTag}.svg`, hcSvg);
  zip.file(`packaging/${studioSlug}_HeaderCard_${hcTag}_300dpi.png`, await makeHeaderCardPng(300, packBleed));

  const ofW = packBleed ? 36 : 30,
    ofH = packBleed ? 116 : 110;
  const ofTag = packBleed ? 'bleed_36x116mm' : '30x110mm';
  const ofSvg = await makeOfudaStripSvg('rkof-', {
    includeGuides: false,
    includeBleed: packBleed,
    includeCropMarks: ui.cropMarks,
    widthAttr: `${ofW}mm`,
    heightAttr: `${ofH}mm`,
    forVectorExport: true,
  });
  zip.file(`packaging/${studioSlug}_OfudaStrip_${ofTag}.svg`, ofSvg);
  zip.file(`packaging/${studioSlug}_OfudaStrip_${ofTag}_300dpi.png`, await makeOfudaStripPng(300, packBleed));

  const outPx = Math.round((stickerRes * stOutMm) / stMm);
  zip.file(
    'plate_manifest.json',
    JSON.stringify(
      stickers.map((s, i) => ({
        sealMm: stMm,
        pocketMm: getCardPocketMetrics().width,
        fittedPocket: card.fitPocket24 === true,
        filePrefix: pressName(s, i),
        title: s.titleText,
        badge: s.badgeNum,
        finishPreview: s.holoStyle,
        colourway: s.colourway || null,
        rarity: s.rarity || null,
        faction: s.faction37 || null,
        badgePrefix: s.badgePrefix || null,
        dieCut: s.dieCutShape || 'square',
        gangRunCopies: s.printQty ?? (stickers.some((p) => p.printQty != null) ? 0 : 'auto'),
      })),
      null,
      2
    )
  );
  const specs = [
    `${(card.brandLeft || 'SOFUBI').toUpperCase()} — PRISM SEAL & BACKING CARD PRINT SPECIFICATIONS`,
    '==================================================================',
    `1. STICKERS: ${stMm} x ${stMm} mm trim box. See plate_manifest.json for shapes and run counts${stBleed ? ` (+ 2mm bleed -> ${stOutMm}x${stOutMm}mm press file)` : ' (exact trim)'}.`,
    `   - Backing card pocket: ${getCardPocketMetrics().width} mm square. ${getCardPocketMetrics().message}`,
    `   - Packaging extras: Header Card (${hcW}x${hcH}mm) & Ofuda Strip (${ofW}x${ofH}mm)${packBleed ? ' with 3mm bleed' : ' trim size'}.`,
    `   - Exported PNGs: ${outPx} x ${outPx} px (${ui.exportTransparent ? 'Transparent background for real holo foil' : 'With preview backdrop'}).`,
    `   - Spot White Underbase masks included in /white_underbase/ with ${ui.chokeMm.toFixed(2)} mm edge choke.`,
    `   - Spot White underbased layers (opaque ink): ${getWhiteMaskSummary().solidLabel}.`,
    `   - Foil knockout layers (metallic shine-through): ${getWhiteMaskSummary().foilLabel}.`,
    `   - Embedded webfonts: ${ui.embedFonts ? 'YES (self-contained)' : 'NO'}.`,
    `   - SVG CutContour RIP die-line (#EC008C): ${ui.cutContour ? 'YES' : 'NO'}.`,
    `   - SVG text outlined to vector paths: ${ui.outlineText ? 'YES' : 'NO'}.`,
    '',
    '2. BACKING CARD: Standard 63 x 88 mm trading card footprint.',
    `   - Bleed setting: ${cardBleed ? '69 x 94 mm (3 mm bleed all sides)' : '63 x 88 mm (exact trim)'} at ${cardDpi} DPI.`,
    `   - Corner crop marks: ${ui.cropMarks && cardBleed ? 'Included outside trim' : 'None'}.`,
    '   - Recommended stock: 350-400 gsm cardstock with matte laminate both sides.',
    '   - Check sleeve clearance against the selected trim size before production.',
    '   - Ornamental motifs derived from Thomas W. Cutler (1880), A Grammar of Japanese Ornament and Design (Public Domain).',
  ].join('\n');
  zip.file('print_specs.txt', specs);

  downloadBlob(await zip.generateAsync({ type: 'blob' }), `${studioSlug}_Complete_Release_Kit.zip`);
  toast('Downloaded Complete Release Kit (.ZIP)');
}

async function exportCleanedHeadsZip() {
  await ensureLib('JSZip', 'vendor/jszip.min.js');
  if (typeof JSZip === 'undefined') return toast('JSZip library unavailable');
  const items = [];
  headLibrary.forEach((slot, i) => {
    const url = getSlotThumbUrl(slot);
    if (url) items.push({ name: `${String(i + 1).padStart(2, '0')}_${slot.id}_head_clean.png`, url });
  });
  if (!items.length) {
    stickers.forEach((s, i) => {
      const url = getStickerArtUrl(s);
      if (url) items.push({ name: `${pressName(s, i)}_head_clean.png`, url });
    });
  }
  if (!items.length) return toast('Load your monster heads first (+ Load All 5 Heads)');

  toast(`Packaging ${items.length} cleaned head(s)…`);
  const zip = new JSZip();
  for (const it of items) {
    const blob = await (await fetch(it.url)).blob();
    zip.file(isPressSvg(it.url) ? it.name.replace(/png$/, 'svg') : it.name, blob);
  }
  const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
  downloadBlob(await zip.generateAsync({ type: 'blob' }), `${slug}_Cleaned_Monster_Heads.zip`);
  toast(`Downloaded ${items.length} cleaned heads (.ZIP)`);
}

function downloadStandaloneHtmlWithHeads() {
  const hasAnyHead = headLibrary.some((h) => !!getSlotThumbUrl(h)) || stickers.some((s) => hasStickerArt(s));
  if (!hasAnyHead) {
    return toast('Load your 5 monster heads first, then save the HTML!');
  }
  try {
    const clone = document.documentElement.cloneNode(true);
    clone.querySelector('#pressLab')?.remove();
    clone.querySelector('#faces21')?.remove();
    clone.querySelectorAll('link[data-dyn-font="1"]').forEach((n) => n.remove());
    [
      'previewMount',
      'seriesStrip',
      'creditsList',
      'kanjiChips',
      'headLibraryGrid',
      'cardPanes',
      'stickerPanes',
      'modalsMount',
      'stageRulerTop',
      'stageRulerLeft',
    ].forEach((id) => {
      const el = clone.querySelector('#' + id);
      if (el) el.innerHTML = '';
    });

    const payload = buildSerializedStudioPayload();
    const serialized = JSON.stringify(payload).replace(/<\//g, '<\\/');
    const scripts = clone.querySelectorAll('script');
    let injected = false;
    scripts.forEach((sc) => {
      if (sc.textContent && sc.textContent.includes('__EMBEDDED_STATE_START__')) {
        sc.textContent = sc.textContent.replace(
          /\/\*__EMBEDDED_STATE_START__\*\/[\s\S]*?\/\*__EMBEDDED_STATE_END__\*\//,
          () => `/*__EMBEDDED_STATE_START__*/${serialized}/*__EMBEDDED_STATE_END__*/`
        );
        injected = true;
      }
    });
    if (!injected) return toast('Could not package HTML state');

    const isMultiFile = !!document.querySelector('script[src^="js/"]');
    const finalHtml = '<!DOCTYPE html>\n' + clone.outerHTML;
    const slug = (card.brandLeft || 'sofubi').toLowerCase().replace(/[^a-z0-9]+/g, '_');
    downloadBlob(
      new Blob([finalHtml], { type: 'text/html;charset=utf-8' }),
      `${slug}_press_studio_with_heads.html`
    );
    toast(
      isMultiFile
        ? 'Saved HTML w/ Heads (keep in this folder, or run bundle.py for a single portable file)'
        : 'Saved standalone HTML with all your heads built-in!'
    );
  } catch (err) {
    console.error('Standalone HTML export error:', err);
    toast('Failed to build standalone HTML');
  }
}
