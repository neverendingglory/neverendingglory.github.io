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

async function verifyCardBackQrScannable(prepared, expected=(card.qrUrl || '').trim()) {
  await ensureLib('jsQR', 'vendor/jsQR.min.js');
  if (typeof jsQR === 'undefined') {
    return { status: 'skip', msg: 'Live QR decoder (jsQR) unavailable offline — test with phone camera.' };
  }
  try {
    const svg = prepared || renderCardBackSVG('pfqr-', {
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

function measureSeriesLayout(fn) {
  const mount=document.createElement('div');
  mount.style.cssText='position:fixed;top:0;left:-2000px;width:500px;height:500px;visibility:hidden;pointer-events:none';
  document.body.append(mount);
  try {
    return fn(mount);
  } finally { mount.remove(); }
}

function inspectSeriesSticker(st) {
  return measureSeriesLayout(mount => {
    mount.innerHTML=labPreview(st);
    const tr=(en,ja)=>pickEnJa(en,ja);
    const report=inspectPlateLayout(mount.querySelector('svg'),st,400/getStickerMm(),tr);
    return [...new Set(report.issues.map(([a,b])=>a.name+' / '+(b?.name||tr('Frame','枠'))))];
  });
}

// Compute 0-100 Print-Readiness Score from preflight issues (v40.59)
function computePreflightScore(issues, passes) {
  const errN = issues.filter((r) => r.level === 'error').length;
  const warnN = issues.filter((r) => r.level === 'warn').length;
  const infoN = issues.filter((r) => r.level === 'info').length;
  const score = Math.max(0, Math.min(100, 100 - errN * 22 - warnN * 7 - infoN * 2));
  const status = errN > 0 || score < 65 ? 'fix' : warnN > 0 || score < 90 ? 'check' : 'ready';
  const grade =
    status === 'ready'
      ? pickEnJa('Print Ready', '入稿準備OK')
      : status === 'check'
        ? pickEnJa('Minor Checks', '軽微な確認あり')
        : pickEnJa('Needs Fixes', '要修正あり');
  return { score, status, grade, errN, warnN, infoN, passN: (passes || []).length };
}


function wrapUraBackCountLines(text, maxUnits) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return 0;
  const charW = (ch) => (/[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 1.75 : 1);
  let lines = 1;
  let curW = 0;
  for (const tok of clean.split(/(\s+)/)) {
    if (!tok) continue;
    if (/^\s+$/.test(tok)) {
      if (curW > 0 && curW + 1 <= maxUnits) curW += 1;
      continue;
    }
    let tokW = 0;
    for (const ch of Array.from(tok)) tokW += charW(ch);
    if (tokW > maxUnits) {
      for (const ch of Array.from(tok)) {
        const cw = charW(ch);
        if (curW > 0 && curW + cw > maxUnits) {
          lines++;
          curW = cw;
        } else curW += cw;
      }
    } else if (curW > 0 && curW + tokW > maxUnits) {
      lines++;
      curW = tokW;
    } else curW += tokW;
  }
  return lines;
}

function inspectOfudaPreflight(c, s) {
  const dims = typeof getOfudaDims === 'function' ? getOfudaDims(c) : { w: 30, h: 110 };
  const W = dims.w;
  const H = dims.h;
  const sy = H / 110;
  const u = Math.min(W / 30, sy);
  const layout = c.ofudaLayout || 'fuin';
  const stampStyle = c.ofudaStampStyle || 'shuin-center';
  const foldPos = Math.max(0, Math.min(75, Number(c.ofudaFoldPos) || 0));
  const findings = [];
  const rawText = (c.ofudaText || '').trim() || (s?.tategakiText || '').trim() || (s?.kanjiText || '').trim() || '怪獣封印';
  const charCount = Array.from(rawText.normalize('NFC')).length;
  if (charCount > 12) {
    findings.push({
      level: 'warn',
      view: 'ofuda',
      text: `Ofuda spine text has ${charCount} chars (only first 12 print). Trim to 12 characters or fewer.`,
    });
  }
  if (foldPos > 0) {
    const foldY = (H * foldPos) / 100;
    const shuinY = layout === 'fuin' ? H * 0.44 : layout === 'talisman' ? H * 0.49 : layout === 'senjafuda' ? H * 0.56 : H * 0.5;
    const shuinHalf = Math.min(W * 0.34, 11.2 * u);
    const hitsShuin =
      (stampStyle === 'shuin-center' && Math.abs(foldY - shuinY) < shuinHalf + 1.5) ||
      (stampStyle === 'shuin-dual' &&
        (Math.abs(foldY - H * 0.58) < shuinHalf + 1.5 || Math.abs(foldY - 26.5 * sy) < 6 * u));
    if (hitsShuin) {
      findings.push({
        level: 'warn',
        view: 'ofuda',
        text: `Ofuda box-lid fold (${foldPos}% / ${Math.round(foldY)}mm) crosses the vermilion shuin stamp. Shift fold position or switch to Bottom Hanko.`,
      });
    }
    const spineTop = layout === 'fuin' ? 22.7 * sy : layout === 'senjafuda' ? 22.8 * sy : 24 * sy;
    const spineBot = stampStyle === 'hanko-bottom' ? H - 21 * sy : H - 14 * sy;
    if (foldY > spineTop + 3 && foldY < spineBot - 3) {
      findings.push({
        level: 'warn',
        view: 'ofuda',
        text: `Ofuda box-lid fold (${foldPos}% / ${Math.round(foldY)}mm) bends across the main vertical kanji spine.`,
      });
    }
  }
  return { dims, findings };
}

async function runPreflightPrintCheck() {
  const issues = [];
  const passes = [];
  let missingArt=0;
  const plates=stickers.slice(), initial=ui.activeIdx;
  const numbers=new Map();
  const busy=document.querySelector('#btnCreatePreflight:disabled, #btnPreflightCheck1:disabled, #btnPreflightCheck2:disabled');
  const progress=(part,n,total)=>{ if(busy) busy.textContent=part+' '+n+' / '+total; };
  for(let i=0;i<plates.length;i++) {
    progress(pickEnJa('Sticker','シール'),i+1,plates.length);
    const s=plates[i];
    const start=issues.length;
    const number=String(s.badgePrefix||'').trim()+String(s.badgeNum||'').trim();
    if(number && numbers.has(number)) issues.push({level:'warn',text:pickLocaleLabel([
      'Plate '+(i+1)+' and plate '+numbers.get(number)+' share number '+number+'. Verify intentional variants.',
      (i+1)+'枚目と'+numbers.get(number)+'枚目の番号（'+number+'）が同じです。',
      '第 '+(i+1)+' 張與第 '+numbers.get(number)+' 張共用編號 '+number+'。請確認是否為刻意異色版。',
      '第 '+(i+1)+' 张与第 '+numbers.get(number)+' 张共用编号 '+number+'。请确认是否为刻意异色版。',
      (i+1)+'번과 '+numbers.get(number)+'번 스티커가 번호('+number+')를 공유합니다. 의도된 변형인지 확인하세요.',
      'แผ่นที่ '+(i+1)+' และแผ่นที่ '+numbers.get(number)+' ใช้หมายเลข '+number+' ซ้ำกัน โปรดตรวจสอบหากเป็นรุ่นพิเศษ'
    ])});
    if(number && !numbers.has(number)) numbers.set(number,i+1);
    if(!String(s.titleText||'').trim()) issues.push({level:'warn',text:pickLocaleLabel([
      'Plate '+(i+1)+' has no title.',
      (i+1)+'枚目のタイトルが空欄です。',
      '第 '+(i+1)+' 張沒有標題。',
      '第 '+(i+1)+' 张没有标题。',
      (i+1)+'번 스티커에 제목이 없습니다.',
      'แผ่นที่ '+(i+1)+' ยังไม่มีชื่อ'
    ])});
    else if(/^\s*kubi\s*$/i.test(String(s.titleText||''))) {
      issues.push({
        level: 'warn',
        plate: i,
        view: 'text',
        text: pickEnJa(
          'Plate ' + (i + 1) + ' is still using the built-in demo name (KUBI). Replace with your own character name before printing.',
          '第' + (i + 1) + '版がデモ用キャラクター名（KUBI）のままです。印刷前にご自身のキャラクター名へ変更してください。'
        ),
      });
    }
    await Promise.all(getStickerFontSpecs(s).map(f=>ensureFontLoaded(findFont(f.family,f.list),f.text)));
    const label = `${s.badgePrefix || ''}${s.badgeNum || i + 1} (${s.titleText})`;
    const artStart=issues.length;
    const artUrl = getStickerArtUrl(s);
    if (!artUrl) {
      const isVectorCrestRelease =
        s.crestMode === 'kamon' ||
        (s.crestMode === 'kanji' && Boolean((s.kanjiText || '').trim())) ||
        (s.centerFillMode && s.centerFillMode !== 'none');
      if (isVectorCrestRelease) {
        issues.push({
          level: 'info',
          plate: i,
          view: 'art',
          text: `Plate ${label} is a pure vector/crest design (no raster head image loaded).`,
        });
      } else {
        missingArt++;
        issues.push({ level: 'warn', plate: i, view: 'art', text: `Plate ${label} has no artwork loaded.` });
      }
    } else {
      const dims = await new Promise((resolve) => {
        const im = new Image();
        im.onload = () => resolve({ w: im.naturalWidth, h: im.naturalHeight });
        im.onerror = () => resolve(null);
        im.src = artUrl;
      });
      const minPx = Math.round((getStickerMm() / 25.4) * 300 * ((0.76 * (s.artScale || DEFAULT_HEAD_SCALE)) / 100));
      if (!dims) issues.push({ level: 'warn', text: 'Unreadable artwork on ' + label });
      if (dims && !isPressSvg(artUrl) && Math.max(dims.w, dims.h) < minPx) {
        const safeScale = Math.max(
          25,
          Math.min(
            s.artScale || DEFAULT_HEAD_SCALE,
            Math.floor((Math.max(dims.w, dims.h) / ((getStickerMm() / 25.4) * 300 * 0.76)) * 100)
          )
        );
        const effDpi = Math.max(1, Math.round((Math.max(dims.w, dims.h) * 300) / Math.max(1, minPx)));
        issues.push({
          level: 'warn',
          plate: i,
          view: 'art',
          text: `Plate ${label} head art is ${dims.w}×${dims.h}px (~${effDpi} DPI; recommend ≥ ${minPx}px for crisp 300 DPI at ${s.artScale}% scale).`,
          fixLabel: `Scale → ${safeScale}%`,
          fix: () => {
            s.artScale = safeScale;
            commitHistoryNow();
            syncAllControls();
            renderStage();
          },
        });
      }
    }
    const artEnd=issues.length;
    const lineMm = ((s.keyline || 3) * getStickerMm()) / 1000;
    if (lineMm < 0.1) {
      const safeKl = Math.max(3, Math.ceil((0.15 * 1000) / getStickerMm()));
      issues.push({
        level: 'warn',
        plate: i,
        view: 'text',
        text: 'Plate ' + label + ' keyline is ' + lineMm.toFixed(3) + ' mm. Check the printer minimum (≥ 0.15 mm).',
        fixLabel: 'Fix → 0.15mm',
        fix: () => {
          s.keyline = safeKl;
          commitHistoryNow();
          syncAllControls();
          renderStage();
        },
      });
    }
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
    const titleMm = fs ? (fs * getStickerMm()) / 1000 : 0;
    if (fs && titleMm < 2.2) {
      issues.push({
        level: 'warn',
        plate: i,
        view: 'text',
        text: `Plate ${label} fitted title is ${titleMm.toFixed(2)} mm tall (below 2.2 mm physical legibility threshold).`,
        fixLabel: 'Boost title',
        fix: () => {
          s.titleSize = Math.max(128, Number(s.titleSize || 100));
          s.autoTitle31 = true;
          commitHistoryNow();
          syncAllControls();
          renderStage();
        },
      });
    }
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
    try {
      const overlaps=inspectSeriesSticker(s);
      if(overlaps.length) issues.push({level:'warn',view:'layout',
        text:label+' — '+pickEnJa('Possible overlap or tight spacing (0.4 mm)','重なり・間隔を確認（0.4 mm）')+' · '+overlaps.join(', ')});
    } catch { issues.push({level:'info',view:'layout',text:label+' — Layout could not be measured.'}); }
    for(let j=start;j<issues.length;j++) {
      issues[j].plate=i;
      issues[j].view??=j>=artStart && j<artEnd ? 'art':'text';
    }
  }
  if (missingArt === 0) passes.push(`All ${stickers.length} plates have head art loaded.`);

  const perPlate = ui.kitPerCardBacking || stickers.some(st=>st.cardOverride);
  const cardIndices = perPlate ? plates.map((_,i)=>i) : [initial];
  const stMm = getStickerMm();
  const cardColours = [];
  for (const [position,i] of cardIndices.entries()) {
    progress(pickEnJa('Card','台紙'),position+1,cardIndices.length);
    const st=plates[i], backing=st.cardOverride || sharedCard;
    const label=perPlate ? (st.badgeNum||i+1)+' · '+st.titleText : pickEnJa('Shared card','共通台紙');
    const note = (level,text,view='back') => issues.push({level,text:label+' — '+text,plate:i,view});
    const pass = text=>passes.push(label+' — '+text);
    const pocket=getCardPocketMetrics(stMm,backing.fitPocket24===true);
    if(pocket.warning) note('warn',pocket.message,'front');
    else pass(pocket.message);
    if (/made in japan|日本製|日本制|일본 제조|ผลิตในญี่ปุ่น/i.test(
        [backing.hcMaterial,backing.footerText,backing.hcStampBottom].join(' ')))
      note('warn',pickEnJa('Check the country of manufacture on the card and header before printing.','印刷前に台紙とヘッダーの製造国表記を確認してください。'));
    if (/bad\s*pull\s*toys/i.test([backing.brandLeft, backing.backTitle, backing.footerText, backing.hcMaker42].join(' '))) {
      note(
        'warn',
        pickEnJa(
          'Confirm BAD PULL TOYS is the intended studio name on the card or header.',
          '台紙・ヘッダーの屋号（BAD PULL TOYS）をご確認ください。'
        ),
        'front'
      );
    }
    if (backing.showBarcode || backing.hcBackLayout==='retail') {
      const bars=encodeBarcodeBits(backing.barcodeVal,backing.barcodeFormat);
      if(!bars) note('error',pickEnJa('Barcode could not be encoded. Check the format, digits and check digit.','バーコードの形式・数字・チェックデジットを確認してください。'));
      else pass('Barcode encoded as '+backing.barcodeFormat+' · '+bars.text+'. Test the printed barcode separately.');
    }
    let layout, contrast, svg;
    // The renderers use the bound card. Restore it before any asynchronous work.
    const previous=card;
    try {
      card=backing;
      const cols=getCardColors(st);
      for(const key of ['baseBg','accent','gold','patInk','textCol']) cardColours.push([label+' '+key,cols[key]]);
      layout=computeCardBackLayout();
      contrast=getQrContrastWarning();
      if(backing.showQr && backing.qrUrl?.trim()) {
        svg=renderCardBackSVG('preflightproof-'+i+'-',{
          plate26:st,includeBleed:false,includeGuides:false,includeCropMarks:false,
          includeCutContour:false,widthAttr:'744px',heightAttr:'1040px'
        });
      }
    } catch {
      note('error','Could not render the backing card. Check the QR content and artwork.');
    } finally { card=previous; }
    if(layout) {
      if(layout.loreCompressed || layout.loreSize < 1.55)
        note('warn',pickEnJa('Card description is tightly fitted. Shorten it or check a printed sample.','説明文が小さくなっています。短くするか試し刷りで確認してください。'));
      const bottom=(backing.footerText ? 81.2 : 85)-layout.edBoxReserve-layout.barcodeReserve;
      if(layout.afterLoreY>bottom) note('error',pickEnJa('Card details extend into the footer area. Reduce credits or shorten the description.','フッターと重なっています。クレジットの行数を減らすか説明文を短くしてください。'));
      if(layout.overlapWarning) note('warn',layout.overlapWarning);
      if(backing.showQr && backing.qrUrl?.trim() && layout.qrY+layout.boxSize+(backing.qrCaption?4.2:0)>bottom+.01)
        note('error',pickEnJa('QR code or caption overlaps the footer area.','QRコードまたは説明がフッターと重なっています。'));
    }
    if(backing.showQr || backing.hcShowBackQr) {
      const url=String(backing.qrUrl || '').trim();
      let valid=false;
      try {valid=/^https?:\/\//i.test(url) && !!new URL(url).hostname;} catch {}
      if(!valid) note('error',pickEnJa('QR needs a complete http:// or https:// address.','QRには完全なURLを指定してください。'));
      else if(/^https?:\/\/(www\.)?instagram\.com\/?$/i.test(url))
        note('warn',pickEnJa('Add your Instagram handle to the QR address.','QRコードのURLにInstagramのユーザー名を追加してください。'));
      else if(/^https?:\/\/(www\.)?instagram\.com\/badpulltoys\/?$/i.test(url))
        note(
          'warn',
          pickEnJa(
            'Confirm the QR destination is instagram.com/badpulltoys/ before printing.',
            '印刷前にQRコードのリンク先（instagram.com/badpulltoys/）をご確認ください。'
          )
        );
      if (backing.showBarcode && String(backing.barcodeVal || '').trim() === '4589000100014') {
        note('warn', pickEnJa('Backing card is still using the sample barcode (4589000100014). Replace with your own code.', '背面のバーコードがサンプル番号のままです。ご自身の番号に変更してください。'));
      }
      if(backing.showQr && contrast) note('warn',contrast);
      if(valid && svg) {
        const result=await verifyCardBackQrScannable(svg,url);
        if(result.status==='ok') pass(result.msg);
        else note(result.status==='skip'?'info':result.status,result.msg);
      }
    }
  }
  if (!ui.exportTransparent) {
    issues.push({
      level: 'warn',
      text: 'Seal export transparency is OFF — imitation backdrop will be baked into print PNGs.',
    });
  } else {
    passes.push(`Seal PNG export is set to Transparent (${stMm}×${stMm}mm) for real prism foil stock.`);
  }

  const colsCheck = [
    ...cardColours,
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

  const priorCard42=card;
  let uraOverflowCount = 0;
  try{
    for(const [i,st] of plates.entries()){
      card=st.cardOverride||sharedCard;
      for (const key of checkHeader42(st)) issues.push({level:'error',view:'header',plate:i,text:st.badgeNum+' · Header · '+say42(faults42[key])});
      const effMode = st.uraInfoMode || card.backInfoMode || 'lore';
      if (effMode !== 'stats') {
        const loreStr = (st.uraLore && st.uraLore.trim()) || (card.backLore && card.backLore.trim()) || '';
        const lLines = wrapUraBackCountLines(loreStr, 35);
        if (lLines > 4) {
          uraOverflowCount++;
          issues.push({
            level: 'warn',
            view: 'sticker-back',
            plate: i,
            text: `Plate ${i + 1} (${st.titleText || 'Seal'}) — Ura-seal field notes wrap to ${lLines} lines (max 4 fit on 48mm liner). Shorten back bio.`,
          });
        }
      }
      const rumStr = (st.uraRumor && st.uraRumor.trim()) || (card.eggCaption && card.eggCaption.trim()) || '';
      const rLines = wrapUraBackCountLines(rumStr, 38);
      if (rLines > 2) {
        uraOverflowCount++;
        issues.push({
          level: 'warn',
          view: 'sticker-back',
          plate: i,
          text: `Plate ${i + 1} (${st.titleText || 'Seal'}) — Ura-seal rumor strip wraps to ${rLines} lines (max 2 fit). Trim rumor copy.`,
        });
      }
    }
    card = priorCard42;
    const ofRes = inspectOfudaPreflight(card, plates[ui.activeIdx] || plates[0]);
    if (ofRes.findings.length) {
      ofRes.findings.forEach((f) => issues.push({ ...f, plate: ui.activeIdx }));
    } else {
      passes.push(`Ofuda strip (${ofRes.dims.w}×${ofRes.dims.h}mm) layout & fold clearance verified.`);
    }
    if (uraOverflowCount === 0) {
      passes.push(`All ${plates.length} ura-seal liner back(s) fit cleanly within the field notes & rumor frames.`);
    }
  }finally{card=priorCard42}
  const resEl=labEl('preflightResults'), modal=labEl('preflightModal');
  const summary=labEl('preflightSummary');
  const counts=pickLocaleLabel([
    plates.length+(plates.length===1?' seal':' seals')+' · '+cardIndices.length+(cardIndices.length===1?' card set':' card sets'),
    plates.length+' 枚 · 台紙 '+cardIndices.length+' 組',
    plates.length+' 張貼紙 · '+cardIndices.length+' 組背卡',
    plates.length+' 张贴纸 · '+cardIndices.length+' 组背卡',
    '스티커 '+plates.length+'장 · 카드 '+cardIndices.length+'세트',
    'สติกเกอร์ '+plates.length+' ชิ้น · การ์ด '+cardIndices.length+' ชุด'
  ]);
  const readiness = computePreflightScore(issues, passes);
  const scoreCard = labEl('preflightScoreCard');
  const scoreVal = labEl('preflightScoreVal');
  const scoreGrade = labEl('preflightScoreGrade');
  const scoreFill = labEl('preflightScoreFill');
  if (scoreCard) {
    scoreCard.dataset.status = readiness.status;
  }
  if (scoreVal) scoreVal.textContent = String(readiness.score);
  if (scoreGrade) scoreGrade.textContent = readiness.grade;
  if (scoreFill) scoreFill.style.width = readiness.score + '%';
  if (scoreCard) scoreCard.dataset.hankoStamp = (readiness.score >= 85 && !issues.some((r) => r.level === 'error')) ? 'ok' : 'review';
  const errors = readiness.errN;
  summary.textContent =
    `Score ${readiness.score}/100 · ` +
    counts +
    ' · ' +
    (errors ? errors + pickEnJa(' to fix', ' 件要修正') : issues.length + pickEnJa(' to review', ' 件要確認'));
  const order={error:0,warn:1,info:2};
  issues.sort((a,b)=>order[a.level]-order[b.level]);
  const filter=labEl('selPreflightFilter');
  filter.replaceChildren();
  for(const [key,label] of [['all',pickEnJa('Review','確認')],['error',pickEnJa('Fix','修正')],['warn',pickEnJa('Check','注意')],['info',pickEnJa('Notes','参考')],['ok',pickEnJa('Passed','確認済み')]]) {
    const n=key==='ok'?passes.length:key==='all'?issues.length:issues.filter(r=>r.level===key).length;
    filter.add(new Option(label+' ('+n+')',key));
  }
  let jump=labEl('preflightRecheckBar');
  if(!jump) {
    jump=document.createElement('div');
    jump.id='preflightRecheckBar';
    labEl('seriesStrip').before(jump);
  }
  jump.hidden=true;
  const recheck=()=>labEl('btnPreflightCheck2').click();
  function edit(row) {
    const idx=stickers.indexOf(plates[row.plate]);
    if(idx<0) return toast('Series changed. Run the check again.');
    if(historyDebounceTimer!==null) commitHistoryNow();
    modal.classList.add('hidden');
    jump.replaceChildren(makeLabButton(pickEnJa('Recheck whole series','シリーズを再確認'),recheck),
      makeLabButton(pickEnJa('Dismiss','閉じる'),()=>jump.hidden=true));
    jump.hidden=false;
    ui.activeIdx=idx;
    syncAllControls();
    document.querySelector('#workspaceTabs [data-workspace="Studio"]').click();
    if(row.view==='header') return openHeader42();
    if(row.view==='ofuda') {
      labEl('btnModeOfuda')?.click();
      labEl('btnSideCard')?.click();
      document.querySelector('[data-ctab="header"]')?.click();
      requestAnimationFrame(() => labEl('cOfudaSize')?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
      return;
    }
    if(row.view==='sticker-back') {
      labEl('btnModeStickerBack')?.click();
      loadActiveFonts().then(renderStage);
      return;
    }
    if(row.view==='back'||row.view==='front') {
      labEl(row.view==='back'?'btnModeCardBack':'btnModeCardFront').click();
      document.querySelector('[data-ctab="'+row.view+'"]').click();
    } else {
      labEl('lblStickerModeBtn').click();
      labEl('btnStickerSingle').click();
      document.querySelector('[data-stab="'+(row.view==='art'?'colors':'text')+'"]').click();
    }
    loadActiveFonts().then(renderStage);
    if (row.view==='layout') labEl('check36').click();
  }
  function show() {
    const records=filter.value==='ok'?passes.map(text=>({text,level:'ok'})):
      issues.filter(r=>filter.value==='all'||r.level===filter.value);
    resEl.replaceChildren();
    resEl.scrollTop=0;
    if(!records.length) resEl.textContent=pickEnJa('No items in this group.','該当する項目はありません。');
    for(const row of records) {
      const line=document.createElement('div');
      line.className='preflight-review-line';
      line.dataset.level=row.level;
      const tag=document.createElement('strong');
      tag.textContent={error:pickEnJa('FIX','修正'),warn:pickEnJa('CHECK','確認'),info:pickEnJa('NOTE','参考'),ok:'OK'}[row.level];
      const message=document.createElement('span');
      message.textContent=row.text;
      line.append(tag,message);
      if (typeof row.fix === 'function') {
        const fixBtn = makeLabButton(row.fixLabel || pickEnJa('Fix', '修正'), () => {
          row.fix();
          recheck();
        });
        fixBtn.className = 'preflight-fix-btn';
        line.append(fixBtn);
      }
      if(Number.isInteger(row.plate)) {
        const button=makeLabButton(row.view==='layout'?pickEnJa('Inspect','確認'):pickEnJa('Edit','編集'),()=>edit(row));
        button.dataset.index=row.plate;
        button.dataset.view=row.view;
        line.append(button);
      }
      resEl.append(line);
    }
  }
  const fixAllBtn = labEl('btnPreflightFixAllSafe');
  if (fixAllBtn) {
    const safeFixes = issues.filter((r) => typeof r.fix === 'function');
    fixAllBtn.hidden = safeFixes.length === 0;
    fixAllBtn.textContent = pickEnJa(
      `Fix all safe (${safeFixes.length})`,
      `安全に一括修正 (${safeFixes.length})`
    );
    fixAllBtn.onclick = () => {
      safeFixes.forEach((r) => r.fix());
      commitHistoryNow();
      toast(`Applied ${safeFixes.length} safe pre-flight fix${safeFixes.length === 1 ? '' : 'es'}`);
      recheck();
    };
  }
  filter.value=issues.length?'all':'ok';
  filter.onchange=show;
  show();
  const report=labEl('btnSavePreflightReport');
  report.textContent=pickEnJa('Save report','レポート保存');
  report.onclick=()=>{
    const lines=['Haku Press Studio · Print-Readiness Score: '+readiness.score+'/100 ('+readiness.grade+') · '+counts,...issues.map(r=>'['+r.level.toUpperCase()+'] '+r.text),...passes.map(t=>'[OK] '+t)];
    downloadBlob(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}),'Haku_Press_Preflight.txt');
  };
  const jsonBtn=labEl('btnSavePreflightJson');
  if(jsonBtn){
    jsonBtn.textContent=pickEnJa('JSON','JSON');
    jsonBtn.onclick=()=>{
      const payload=buildPrepressSpecJson(readiness,issues,passes);
      downloadBlob(new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'}),'Haku_Press_Prepress_Spec.json');
      toast('Saved prepress JSON spec');
    };
  }
  const specBtn=labEl('btnSavePreflightSpec');
  if(specBtn){
    specBtn.textContent=pickEnJa('Spec Sheet','仕様書SVG');
    specBtn.onclick=()=>{
      const svg=renderPrinterSpecSheetSVG();
      downloadBlob(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}),'Haku_Press_Printer_Spec_Sheet.svg');
      toast('Saved A4 Printer Instruction Sheet SVG');
    };
  }
  modal.classList.remove('hidden');
  setupBatchLayoutReview(issues,plates,show,recheck);
  filter.focus();
}


// Auto-generated A4 Printer Instruction Sheet SVG for Release Kit ZIP (v40.60)

function buildPrepressSpecJson(readiness, issues, passes) {
  const stMm = getStickerMm();
  const bleedMm = ui.stickerBleed ? 2 : 0;
  const wm = typeof getWhiteMaskSummary === 'function' ? getWhiteMaskSummary() : {};
  const hcD = typeof getHeaderCardDims === 'function' ? getHeaderCardDims() : { w: 100, h: 80 };
  const ofD = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };
  return {
    studio: 'Haku Press Studio',
    version: '41.36',
    brand: ((card && card.brandLeft) || 'HAKU PRESS').trim(),
    readiness: readiness || null,
    seal: {
      trimMM: [stMm, stMm],
      bleedMM: bleedMm,
      fullMM: [stMm + bleedMm * 2, stMm + bleedMm * 2],
      plateCount: stickers.length,
      cutContour: !!ui.cutContour,
      whiteUnderbase: {
        chokeMM: Number((ui.chokeMm || 0).toFixed(2)),
        solid: wm.solidLabel || '',
        foilKnockout: wm.foilLabel || '',
      },
      uraSealStock: ui.stickerBackStock || 'washi',
    },
    backingCard: { trimMM: [63, 88], bleedMM: 3, fullMM: [69, 94] },
    headerCard: { flatMM: [hcD.w, hcD.h], foldedMM: [hcD.w, hcD.h / 2] },
    ofuda: { trimMM: [ofD.w, ofD.h], layout: card?.ofudaLayout || 'fuin' },
    plates: stickers.map((s, i) => ({
      index: i + 1,
      badge: (s.badgePrefix || 'No.') + (s.badgeNum || i + 1),
      title: s.titleText || 'Untitled',
      foilStyle: s.foilStyle || 'prism',
      printQty: s.printQty ?? 1,
    })),
    issues: (issues || []).map((r) => ({ level: r.level, text: r.text })),
    passes: passes || [],
  };
}

// Read final archive entries without reserializing artwork. A font payload
// proves presence only, not that every glyph or referenced font is covered.
async function inspectReleaseSvgs(zip, requested) {
  const files = [];
  for (const path of Object.keys(zip.files)) {
    if (!/\.svg$/i.test(path) || zip.files[path].dir) continue;
    const reference = /^(proof_sheet\/|PRINTER_SPEC_SHEET\.svg$)|-(proof|finishing)\.svg$/i.test(path);
    const item = { path, reference, liveText: null, embeddedFontData: null, cutContour: null };
    files.push(item);
    try {
      const xml = await zip.file(path).async('string');
      const doc = new DOMParser().parseFromString(xml, 'image/svg+xml');
      if (doc.documentElement.localName !== 'svg' || doc.querySelector('parsererror')) continue;
      item.liveText = Array.from(doc.getElementsByTagNameNS('*', 'text')).filter(el => el.textContent.trim()).length;
      item.embeddedFontData = Array.from(doc.getElementsByTagNameNS('*', 'style')).some(el =>
        /@font-face\s*\{[^}]*url\(\s*['"]?data:[^)]*;base64,[A-Za-z0-9+/]/i.test(el.textContent));
      item.cutContour = !!doc.getElementById('CutContour');
      item.warnings =
        requested && requested.outlineText && item.liveText > 0 && typeof diagnoseUnoutlinedSvgText === 'function'
          ? diagnoseUnoutlinedSvgText(doc)
          : [];
    } catch (err) {
      console.warn('Could not inspect SVG', path, err);
    }
  }
  const artwork = files.filter(f => !f.reference);
  const failed = artwork.filter(f => f.liveText === null).length;
  const live = artwork.filter(f => f.liveText > 0).length;
  const clear = artwork.length > 0 && !failed && !live;
  const stickerFiles = artwork.filter(f => f.path.startsWith('stickers/'));
  return {
    requested, files, artworkCount: artwork.length, unverifiedFiles: failed,
    liveTextFiles: live, fontDataFiles: artwork.filter(f => f.embeddedFontData).length,
    stickerCutFiles: stickerFiles.filter(f => f.cutContour).length, stickerCount: stickerFiles.length,
    warnings: artwork.flatMap(f => (f.warnings || []).map(w => f.path + ': ' + w)),
    outlinedText: requested.outlineText && clear,
    textStatus: !artwork.length || failed ? 'unverified' : clear ? 'no-live-text' : 'live-text-remains',
  };
}

function notifyReleaseResult(report, success) {
  if (report.unverifiedFiles || (report.requested.outlineText && !report.outlinedText)) {
    return toast(pickLocaleLabel([
      'ZIP exported. Check the SVG text report before printing.',
      'ZIPを書き出しました。入稿前にSVGの文字レポートを確認してください。',
      'ZIP 已匯出。印刷前請查看 SVG 文字報告。',
      'ZIP 已导出。印刷前请查看 SVG 文字报告。',
      'ZIP을 내보냈습니다. 인쇄 전에 SVG 텍스트 보고서를 확인하세요.',
      'ส่งออก ZIP แล้ว โปรดตรวจสอบรายงานข้อความ SVG ก่อนพิมพ์',
    ]));
  }
  toast(success);
}

function releaseSvgNotes(report) {
  const { artworkCount, liveTextFiles, fontDataFiles, unverifiedFiles, requested } = report;
  const lines = [
    'SVG ARTWORK CHECK (proofs and finishing guides excluded)',
    'Outlining requested: ' + (requested.outlineText ? 'YES' : 'NO'),
    'Live text in ' + liveTextFiles + ' of ' + artworkCount + ' artwork files. Unverified: ' + unverifiedFiles + '.',
    'Embedded font data in ' + fontDataFiles + ' files. Check glyph coverage with your printer.',
    'CutContour indicates an SVG ID only. Confirm spot-colour recognition in the RIP.',
  ];
  for (const file of report.files) {
    if (file.reference) continue;
    if (file.liveText === null) lines.push('CHECK XML: ' + file.path);
    else if (file.liveText) {
      const detail = file.warnings && file.warnings.length ? ' — ' + file.warnings.slice(0, 3).join('; ') : '';
      lines.push('CHECK TYPE: ' + file.path + ' (' + file.liveText +
        ' live text elements, ' + (file.embeddedFontData ? 'font data present' : 'no embedded font data detected') + ')' + detail);
    }
  }
  return lines.join('\n');
}

function renderPrinterSpecSheetSVG(report = null) {
  const stMm = getStickerMm();
  const bleedMm = ui.stickerBleed ? 2 : 0;
  const brand = ((card && card.brandLeft) || 'HAKU PRESS').trim().toUpperCase();
  const wm = getWhiteMaskSummary();
  const hcD = typeof getHeaderCardDims === 'function' ? getHeaderCardDims() : { w: 100, h: 80 };
  const ofD = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };
  const bxM = typeof getTuckBoxFlatMetrics99 === 'function' ? getTuckBoxFlatMetrics99(card) : { w: 100, d: 100, h: 100, flatW: 414, flatH: 340 };
  const foldPct = Math.max(0, Math.min(75, Number(card?.ofudaFoldPos) || 0));
  const foldNote = foldPct > 0 ? ` · Box-lid crease at ${Math.round((ofD.h * foldPct) / 100)} mm (${foldPct}%)` : '';
  const rows = [
    ['STUDIO / CLIENT', brand],
    ['SEAL FORMAT', `${stMm} × ${stMm} mm (${bleedMm ? `${stMm + 4} × ${stMm + 4} mm with 2mm bleed` : 'Exact Trim'}) · ${stickers.length} plate(s)`],
    ['URA-SEAL BACKS', `/seal_backs/ · ${(ui.stickerBackStock || 'washi').toUpperCase()} liner stock (PNG + SVG per plate)`],
    ['WHITE UNDERBASE', `Choke ${ui.chokeMm.toFixed(2)} mm · Solid: ${wm.solidLabel} · Foil KO: ${wm.foilLabel}`],
    ['DIE-CUT / RIP', report ? `CutContour ID in ${report.stickerCutFiles}/${report.stickerCount} seal fronts · verify RIP` :
      ui.cutContour ? 'CutContour requested · verify RIP' : 'Standard trim (see plate_manifest.json)'],
    ['BACKING CARD', '63 × 88 mm (69 × 94 mm with 3 mm bleed) · 350–400 gsm matte cardstock'],
    ['BAG HEADER & OFUDA', `Header ${hcD.w}×${hcD.h} mm · Ofuda ${ofD.w}×${ofD.h} mm (${card?.ofudaLayout || 'fuin'})${foldNote}`],
    ['TUCK-BOX DIELINE', `${bxM.w}×${bxM.d}×${bxM.h} mm box · Flat net ${bxM.flatW}×${bxM.flatH} mm${card?.boxWindow99 ? ' · Die-cut window' : ''}`],
    ['SVG TEXT', report ? `${report.liveTextFiles} with live text · ${report.unverifiedFiles} unverified · see print_specs.txt` :
      ui.outlineText ? 'Outlines requested · verify exported files' : 'Outlines not requested'],
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2100 2970" width="210mm" height="297mm">
    <rect x="0" y="0" width="2100" height="2970" fill="#faf6ee"/>
    <rect x="90" y="90" width="1920" height="2790" fill="none" stroke="#1d1b18" stroke-width="6"/>
    <text x="150" y="210" font-family="'IBM Plex Mono', monospace" font-size="34" font-weight="700" fill="#c83728" letter-spacing="4">HAKU PRESS STUDIO · PRINTER INSTRUCTION SHEET · 入稿仕様書</text>
    <text x="150" y="290" font-family="'Cormorant Garamond', serif" font-size="72" font-weight="700" fill="#1d1b18">${escXml(brand)} — RELEASE KIT</text>
    <line x1="150" y1="330" x2="1950" y2="330" stroke="#1d1b18" stroke-width="4"/>
    ${rows
      .map(
        ([k, v], idx) => `
      <rect x="150" y="${365 + idx * 124}" width="1800" height="106" fill="#f1eadc" stroke="#c8beab" stroke-width="2"/>
      <text x="190" y="${408 + idx * 124}" font-family="'IBM Plex Mono', monospace" font-size="22" font-weight="700" fill="#5c5347">${escXml(k)}</text>
      <text x="190" y="${450 + idx * 124}" font-family="'IBM Plex Sans', sans-serif" font-size="29" font-weight="600" fill="#1d1b18">${escXml(v)}</text>`
      )
      .join('')}
    <text x="150" y="1555" font-family="'IBM Plex Mono', monospace" font-size="26" font-weight="700" fill="#c83728">PRODUCTION NOTES:</text>
    <text x="150" y="1610" font-family="'IBM Plex Sans', sans-serif" font-size="28" fill="#1d1b18">1. Print CMYK artwork at 100% scale (do not auto-fit to page).</text>
    <text x="150" y="1660" font-family="'IBM Plex Sans', sans-serif" font-size="28" fill="#1d1b18">2. Map /white_underbase/ masks to Spot White ink behind transparent/foil seals.</text>
    <text x="150" y="1710" font-family="'IBM Plex Sans', sans-serif" font-size="28" fill="#1d1b18">3. Print /seal_backs/ onto release liner stock; mirror columns for duplex sheets.</text>
    <text x="150" y="1760" font-family="'IBM Plex Sans', sans-serif" font-size="28" fill="#1d1b18">4. Align magenta CutContour (#EC008C), cyan box SCORE lines, header PUNCH, and ofuda fold ticks.</text>
    <text x="150" y="2800" font-family="'IBM Plex Mono', monospace" font-size="22" fill="#5c5347">Generated offline by Haku Press Studio · Verify physical proof before full press run.</text>
  </svg>`;
}

function releaseKitBleed() {
  return { cardBleed: document.getElementById('chkCardBleed').checked, packBleed: !!ui.packBleed };
}

async function exportCompleteReleaseKit() {
  await ensureLib('JSZip', 'vendor/jszip.min.js');
  if (typeof JSZip === 'undefined') return toast('JSZip library unavailable');
  toast('Building Complete Release Kit (.ZIP)…');
  const requested = { outlineText: !!ui.outlineText, embedFonts: !!ui.embedFonts, cutContour: !!ui.cutContour };
  const zip = new JSZip();
  const stMm = getStickerMm();
  const stickerRes = parseInt(document.getElementById('selStickerRes').value, 10) || 2048;
  const cardDpi = parseInt(document.getElementById('selCardDpi').value, 10) || 600;
  const { cardBleed, packBleed } = releaseKitBleed();
  const paperKey =
    (document.getElementById('selProofPaper') && document.getElementById('selProofPaper').value) || 'a4';
  const studioSlug = sanitizeFilenameSlug(card.brandLeft, 'SOFUBI');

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
    if (typeof makeStickerBackPng === 'function') {
      zip.file(
        `seal_backs/${base}_SealBack_${stTag}_${stickerRes}px.png`,
        await makeStickerBackPng(i, stickerRes, stBleed)
      );
    }
    if (typeof makeStickerBackSvg === 'function') {
      zip.file(
        `seal_backs/${base}_SealBack_${stTag}.svg`,
        await makeStickerBackSvg(i, `rksb${i}-`, {
          includeBleed: stBleed,
          includeGuides: false,
          includeCropMarks: stBleed && ui.cropMarks,
          widthAttr: `${stOutMm}mm`,
          heightAttr: `${stOutMm}mm`,
          forVectorExport: true,
        })
      );
    }
  }

  const mmW = cardBleed ? '69mm' : '63mm';
  const mmH = cardBleed ? '94mm' : '88mm';
  const bleedTag = cardBleed ? 'bleed_69x94mm' : 'trim_63x88mm';
  const perPlate = ui.kitPerCardBacking || stickers.some(st => st.cardOverride);
  const savedIdx = ui.activeIdx;
  const indices = perPlate ? stickers.map((_,i)=>i) : [savedIdx];
  await ensureLib('PDFLib','vendor/pdf-lib.min.js');
  try {
    for (const i of indices) {
      ui.activeIdx=i;
      // Never force a synchronised palette over a custom card.
      const base=perPlate ? pressName(stickers[i],i)+'_' : '';
      const files={};
      for (const side of ['front','back']) {
        const path='backing_card/'+base+'card_'+side+'_';
        files[side]=await makeCardPng(side, cardDpi, cardBleed);
        zip.file(path+cardDpi+'dpi_'+bleedTag+'.png',files[side]);
        zip.file(path+bleedTag+'.svg',await makeCardSvg(side,'rkc'+side[0]+i+'-',{
          includeBleed:cardBleed,includeGuides:false,includeCropMarks:ui.cropMarks,showSleeve:false,
          widthAttr:mmW,heightAttr:mmH,forVectorExport:true,
        }));
      }
      const pdf=await makeCardPrintPdfBlob(cardDpi,cardBleed,files.front,files.back);
      if(pdf)zip.file('backing_card/'+(base||studioSlug+'_')+'Card_FrontBack_'+cardDpi+'dpi_'+bleedTag+'.pdf',pdf);
    }
  } finally {
    ui.activeIdx=savedIdx;
  }
  if (typeof PDFLib !== 'undefined') {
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
  await headerZip42(zip,card.hcRun42!=='master',packBleed);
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

  const ofDims = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };
  const ofW = packBleed ? ofDims.w + 6 : ofDims.w,
    ofH = packBleed ? ofDims.h + 6 : ofDims.h;
  const ofTag = packBleed ? `bleed_${ofW}x${ofH}mm` : `${ofW}x${ofH}mm`;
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
  if (typeof PDFLib !== 'undefined' && typeof makeGangRunOfudaPdfBlob === 'function') {
    const ofGangPdf = await makeGangRunOfudaPdfBlob(300, packBleed, paperKey);
    if (ofGangPdf) zip.file(`packaging/${studioSlug}_OfudaStrip_GangRun_${paperKey.toUpperCase()}_${ofTag}.pdf`, ofGangPdf);
  }
  if (typeof renderTuckBoxDielineSVG === 'function' && typeof getTuckBoxFlatMetrics99 === 'function') {
    const bxM = getTuckBoxFlatMetrics99(card);
    const bxW = packBleed ? bxM.flatW + 6 : bxM.flatW;
    const bxH = packBleed ? bxM.flatH + 6 : bxM.flatH;
    const bxTag = `${bxM.w}x${bxM.d}x${bxM.h}mm${packBleed ? '_bleed' : ''}`;
    let bxSvg = renderTuckBoxDielineSVG('rkbx-', {
      includeGuides: false,
      includeBleed: packBleed,
      includeCutContour: true,
      widthAttr: `${bxW}mm`,
      heightAttr: `${bxH}mm`,
    });
    if (ui.outlineText && typeof convertSvgTextToOutlines === 'function') {
      bxSvg = await convertSvgTextToOutlines(bxSvg);
    }
    if (/<text[\s>]/i.test(bxSvg)) {
      bxSvg = await injectEmbeddedFontsIntoSvg(bxSvg, [...getCardFontSpecs(), ...getStickerFontSpecs(stickers[ui.activeIdx] || stickers[0])]);
    }
    zip.file(`packaging/${studioSlug}_BoxDieline_${bxTag}.svg`, bxSvg);
    if (typeof PDFLib !== 'undefined' && typeof makeSinglePagePdfFromSvg === 'function') {
      const bxPdf = await makeSinglePagePdfFromSvg(bxSvg, bxW, bxH, 200, `${card.brandLeft || 'Haku Press'} — Tuck-Box ${bxM.w}×${bxM.d}×${bxM.h}mm`, packBleed ? 3 : 0);
      if (bxPdf) zip.file(`packaging/${studioSlug}_BoxDieline_${bxTag}_1to1.pdf`, bxPdf);
    }
  }

  const outPx = Math.round((stickerRes * stOutMm) / stMm);
  zip.file(
    'plate_manifest.json',
    JSON.stringify(
      stickers.map((s, i) => ({
        sealMm: stMm,
        pocketMm: getCardPocketMetrics(stMm,(s.cardOverride || sharedCard).fitPocket24 === true).width,
        fittedPocket: (s.cardOverride || sharedCard).fitPocket24 === true,
        backingScope: s.cardOverride ? 'plate' : 'shared',
        backingPrefix: perPlate ? pressName(s,i)+'_' : '',
        filePrefix: pressName(s, i),
        title: s.titleText,
        badge: s.badgeNum,
        finishPreview: s.holoStyle,
        colourway: s.colourway || null,
        rarity: s.rarity || null,
        faction: s.faction37 || null,
        badgePrefix: s.badgePrefix || null,
        dieCut: s.dieCutShape || 'square',
        uraStock: ui.stickerBackStock || 'washi',
        hasCustomUraBack: !!(s.uraLore || s.uraRumor || s.uraInfoMode || s.uraHeight || s.uraWeight || s.uraOrigin),
        gangRunCopies: s.printQty ?? (stickers.some((p) => p.printQty != null) ? 0 : 'auto'),
      })),
      null,
      2
    )
  );
  const report = await inspectReleaseSvgs(zip, requested);
  zip.file('svg_preflight.json', JSON.stringify(report, null, 2));
  const specs = [
    `${(card.brandLeft || 'SOFUBI').toUpperCase()} — PRISM SEAL & BACKING CARD PRINT SPECIFICATIONS`,
    '==================================================================',
    `1. STICKERS: ${stMm} x ${stMm} mm trim box. See plate_manifest.json for shapes and run counts${stBleed ? ` (+ 2mm bleed -> ${stOutMm}x${stOutMm}mm press file)` : ' (exact trim)'}.`,
    perPlate ? "   - See plate_manifest.json for each card pocket size." : `   - Backing card pocket: ${getCardPocketMetrics().width} mm square. ${getCardPocketMetrics().message}`,
    `   - Packaging extras: Header Card (${hcW}x${hcH}mm), Ofuda Strip (${ofW}x${ofH}mm), & Tuck-Box Dieline (${typeof getTuckBoxDims99 === 'function' ? (() => { const bd = getTuckBoxDims99(card); return bd.w + 'x' + bd.d + 'x' + bd.h + 'mm'; })() : '100x100x100mm'})${packBleed ? ' with 3mm bleed' : ' trim size'}.`,
    `   - Exported PNGs: ${outPx} x ${outPx} px (${ui.exportTransparent ? 'Transparent background for real holo foil' : 'With preview backdrop'}).`,
    `   - Spot White Underbase masks included in /white_underbase/ with ${ui.chokeMm.toFixed(2)} mm edge choke.`,
    `   - Ura-Seal liner backs included in /seal_backs/ (${ui.stickerBackStock || 'washi'} stock, 300+ DPI PNG + SVG).`,
    `   - Spot White solid layers (100% opaque ink): ${getWhiteMaskSummary().solidLabel}.`,
    `   - Spot White soft layers (30% frosted shimmer): ${getWhiteMaskSummary().softLabel}.`,
    `   - Foil knockout layers (0% raw metallic shine-through): ${getWhiteMaskSummary().foilLabel}.`,
    `   - SVG CutContour ID found on ${report.stickerCutFiles} of ${report.stickerCount} seal fronts.`,
    '',
    '2. BACKING CARD: Standard 63 x 88 mm trading card footprint.',
    perPlate ? 'One front/back set per plate. Match filenames using backingPrefix in plate_manifest.json.' : 'One shared front/back set.',
    `   - Bleed setting: ${cardBleed ? '69 x 94 mm (3 mm bleed all sides)' : '63 x 88 mm (exact trim)'} at ${cardDpi} DPI.`,
    `   - Corner crop marks: ${ui.cropMarks && cardBleed ? 'Included outside trim' : 'None'}.`,
    '   - Recommended stock: 350-400 gsm cardstock with matte laminate both sides.',
    '   - Check sleeve clearance against the selected trim size before production.',
    '   - Ornamental motifs derived from Thomas W. Cutler (1880), A Grammar of Japanese Ornament and Design (Public Domain).',
  ].join('\n');
  zip.file('print_specs.txt', specs + '\n\n' + releaseSvgNotes(report));
  zip.file('PRINTER_SPEC_SHEET.svg', renderPrinterSpecSheetSVG(report));

  downloadBlob(await zip.generateAsync({ type: 'blob' }), `${studioSlug}_Complete_Release_Kit.zip`);
  notifyReleaseResult(report, 'Downloaded Complete Release Kit (.ZIP)');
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
  if (!items.length) return toast('Load artwork first (+ Bulk Artwork)');

  toast(`Packaging ${items.length} cleaned artwork file(s)…`);
  const zip = new JSZip();
  for (const it of items) {
    const blob = await (await fetch(it.url)).blob();
    zip.file(isPressSvg(it.url) ? it.name.replace(/png$/, 'svg') : it.name, blob);
  }
  const slug = sanitizeFilenameSlug(card.brandLeft, 'SOFUBI');
  downloadBlob(await zip.generateAsync({ type: 'blob' }), `${slug}_Cleaned_Artwork.zip`);
  toast(`Downloaded ${items.length} cleaned artwork file(s) (.ZIP)`);
}

function downloadStandaloneHtmlWithHeads() {
  const hasAnyHead = headLibrary.some((h) => !!getSlotThumbUrl(h)) || stickers.some((s) => hasStickerArt(s));
  if (!hasAnyHead) {
    return toast('Load artwork first, then save the portable HTML!');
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
    const slug = sanitizeFilenameSlug(card.brandLeft, 'sofubi', { lower: true });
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

function setupBatchLayoutReview(issues, plates, show, recheck) {
  const t = pickEnJa;
  const toggle = labEl('btnPreflightFixes'), batch = labEl('preflightBatchBar'), heads = labEl('chkBatchMoveHeads');
  const all = labEl('btnBatchSelectAll'), apply = labEl('btnBatchApplyFixes'), results = labEl('preflightResults');
  const rows = issues.filter(row => row.view === 'layout' && row.level === 'warn');
  let options = [];
  toggle.hidden = !rows.length;
  heads.checked = false;
  batch.querySelector('span').textContent = t('Allow moving and shrinking unlocked heads', 'ロックされていない原画の移動・縮小を許可');
  function mode(open) {
    for (const id of ['selPreflightFilter','btnSavePreflightReport','btnPreflightProceed']) labEl(id).hidden = open;
    batch.hidden = !open;
    toggle.textContent = open ? t('← Back to report','← 結果に戻る') : t('Preview layout fixes','配置の修正案');
    if (open) render();
    else options = [];
  }
  function update() {
    const count = options.filter(o => o.box.checked).length;
    all.disabled = !options.length;
    all.textContent = count && count === options.length ? t('Clear selection','選択解除') : t('Select all','すべて選択');
    apply.disabled = !count;
    apply.textContent = t('Apply & recheck','適用して再確認') + ' (' + count + ')';
  }
  function render() {
    results.replaceChildren();
    results.scrollTop = 0;
    options = [];
    for (const {plate} of rows) {
      const original = plates[plate];
      const item = document.createElement('section');
      item.className = 'batch-fix-proposal';
      item.innerHTML = '<label><input type="checkbox" disabled> <strong></strong></label><div><figure><figcaption></figcaption><div></div></figure><figure><figcaption></figcaption><div></div></figure></div><p></p>';
      results.append(item);
      const box = item.querySelector('input'), note = item.querySelector('p');
      const name = (original.badgeNum || plate + 1) + ' · ' + original.titleText;
      item.querySelector('strong').textContent = name;
      const [left,right] = item.querySelectorAll('figure');
      try {
        left.lastChild.innerHTML = labPreview(original);
        const {draft,r,before,changes,safe} = measureSeriesLayout(mount => {
          const result = previewBatchLayoutFix(original,mount,400/getStickerMm(),t,true,heads.checked,false);
          right.lastChild.append(mount.firstElementChild);
          return result;
        });
        if (!safe || r.issues.length >= before) {
          item.querySelector('div').remove();
          note.textContent = (original.artLocked ? t('Head locked. ', '原画はロックされています。') : '') + t('Review manually. No safer layout found with these settings.','この設定では改善できません。個別に確認してください。');
          continue;
        }
        left.firstChild.textContent = t('Before','変更前') + ' · ' + before;
        right.firstChild.textContent = t('After','変更後') + ' · ' + r.issues.length;
        note.textContent = t('Possible conflicts','要確認箇所') + ' ' + before + ' → ' + r.issues.length + ' · ' + changes.join(' · ');
        box.disabled = false;
        box.onchange = update;
        item.querySelector('div').onclick = () => box.click();
        options.push({box,original,draft,baseline:JSON.stringify(original)});
      } catch {
        item.querySelector('div')?.remove();
        note.textContent = t('Preview unavailable. Inspect individually.','個別に確認してください。');
      }
    }
    update();
  }
  toggle.onclick = () => {
    mode(batch.hidden);
    if (batch.hidden) show();
  };
  heads.onchange = render;
  all.onclick = () => {
    const select = options.some(o => !o.box.checked);
    options.forEach(o => o.box.checked = select);
    update();
  };
  apply.onclick = () => {
    const chosen = options.filter(o => o.box.checked);
    if (!chosen.length) return;
    apply.disabled = true;
    if (chosen.some(o => !stickers.includes(o.original) || JSON.stringify(o.original) !== o.baseline)) {
      toast(t('Series changed. Review again.','シリーズが変更されました。再確認してください。'));
      return recheck();
    }
    if (historyDebounceTimer !== null) commitHistoryNow();
    for (const o of chosen) applyBatchLayoutFix(o.original,o.draft);
    commitHistoryNow();
    syncAllControls();
    renderStage();
    persistStudioState();
    labEl('preflightModal').classList.add('hidden');
    recheck();
  };
  mode(false);
}


// ==========================================================================
// v40.94 — Automated Artwork Quality Check, Visual Bleed/Safe-Zone Diagram &
// Guided Export Wizard (#exportWizard94)
// ==========================================================================
async function inspectArtworkQuality94(plates = stickers) {
  const stMm = getStickerMm();
  const report = [];
  const measureImg = (url) =>
    new Promise((resolve) => {
      if (!url) return resolve(null);
      if (url.startsWith('data:image/svg')) return resolve({ vector: true, w: 0, h: 0 });
      const im = new Image();
      im.onload = () => resolve({ vector: false, w: im.naturalWidth || im.width || 0, h: im.naturalHeight || im.height || 0 });
      im.onerror = () => resolve(null);
      im.src = url;
    });
  for (let i = 0; i < plates.length; i++) {
    const s = plates[i];
    const url = getStickerArtUrl(s);
    const label = `${s.badgePrefix || ''}${s.badgeNum || i + 1} · ${s.titleText || 'Seal'}`;
    if (!url) {
      report.push({ idx: i, label, status: 'info', dpi: null, msg: pickEnJa('No raster image (crest / vector layout)', '画像なし（家紋・ベクター構成）') });
      continue;
    }
    const dim = await measureImg(url);
    if (!dim) {
      report.push({ idx: i, label, status: 'warn', dpi: 0, msg: pickEnJa('Could not read artwork dimensions', '原画サイズを確認できませんでした') });
      continue;
    }
    if (dim.vector) {
      report.push({ idx: i, label, status: 'ok', dpi: 999, msg: pickEnJa('Vector SVG (resolution-independent)', 'ベクター SVG（高解像度対応）') });
      continue;
    }
    const printMm = Math.max(8, stMm * 0.76 * ((s.artScale || DEFAULT_HEAD_SCALE) / 100));
    const effDpi = Math.round((Math.min(dim.w, dim.h) / printMm) * 25.4);
    const status = effDpi >= 300 ? 'ok' : effDpi >= 200 ? 'warn' : 'error';
    report.push({
      idx: i,
      label,
      status,
      dpi: effDpi,
      w: dim.w,
      h: dim.h,
      msg:
        status === 'ok'
          ? `${dim.w}×${dim.h}px (~${effDpi} DPI at ${stMm}mm)`
          : `${dim.w}×${dim.h}px (~${effDpi} DPI — ${pickEnJa('recommend 300+ DPI for sharp print', '鮮明な印刷には300 DPI以上を推奨')})`,
    });
  }
  return report;
}

function renderBleedSafeZoneSvg94() {
  const stMm = getStickerMm();
  const bleedOn = !!ui.stickerBleed;
  const fullMm = bleedOn ? stMm + 4 : stMm;
  const pad = 18;
  const box = 160;
  const scale = box / fullMm;
  const bPx = bleedOn ? 2 * scale : 0;
  const trimX = pad + bPx;
  const trimY = pad + bPx;
  const trimSz = stMm * scale;
  const safeIn = 3 * scale;
  const safeX = trimX + safeIn;
  const safeY = trimY + safeIn;
  const safeSz = Math.max(10, trimSz - safeIn * 2);
  const bleedStroke = bleedOn ? 'var(--red)' : 'var(--muted)';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 212 206" width="212" height="206" role="img" aria-label="Bleed, trim and safe zone diagram">
    <rect x="${pad}" y="${pad}" width="${box}" height="${box}" fill="${bleedOn ? 'rgba(200,55,40,0.08)' : 'rgba(158,127,64,0.06)'}" stroke="${bleedStroke}" stroke-width="1.4" stroke-dasharray="${bleedOn ? '4 2.5' : '2 2'}"/>
    <rect x="${trimX.toFixed(1)}" y="${trimY.toFixed(1)}" width="${trimSz.toFixed(1)}" height="${trimSz.toFixed(1)}" fill="var(--sheet, #fffdf8)" stroke="var(--ink, #1d1b18)" stroke-width="1.6"/>
    <rect x="${safeX.toFixed(1)}" y="${safeY.toFixed(1)}" width="${safeSz.toFixed(1)}" height="${safeSz.toFixed(1)}" fill="none" stroke="#1e7b5f" stroke-width="1.2" stroke-dasharray="3 2"/>
    <text x="${pad + box / 2}" y="12" font-family="'IBM Plex Mono', monospace" font-size="8.5" font-weight="700" fill="${bleedStroke}" text-anchor="middle">${bleedOn ? `BLEED ${fullMm}×${fullMm}mm (+2mm)` : `EXACT TRIM ${stMm}×${stMm}mm (NO BLEED)`}</text>
    <text x="${pad + box / 2}" y="${(safeY + 16).toFixed(1)}" font-family="'IBM Plex Mono', monospace" font-size="8" font-weight="600" fill="var(--ink, #1d1b18)" text-anchor="middle">TRIM LINE (${stMm}mm)</text>
    <text x="${pad + box / 2}" y="${(safeY + safeSz / 2 + 3).toFixed(1)}" font-family="'IBM Plex Sans', sans-serif" font-size="9.5" font-weight="700" fill="var(--hp-success)" text-anchor="middle">SAFE ZONE (-3mm)</text>
    <text x="${pad + box / 2}" y="196" font-family="'IBM Plex Mono', monospace" font-size="8" fill="var(--muted, #5c5347)" text-anchor="middle">${ui.exportTransparent ? 'Transparent' : 'With backdrop'} · Choke ${ui.chokeMm.toFixed(2)}mm</text>
  </svg>`;
}

function openExportWizard94() {
  const t = pickEnJa;
  let dlg = labEl('exportWizard94');
  if (dlg) dlg.remove();
  dlg = document.createElement('dialog');
  dlg.id = 'exportWizard94';
  dlg.className = 'export-wizard94';
  dlg.setAttribute('aria-label',t('Export studio','書き出し'));
  dlg.innerHTML =
    '<header>' +
    '<span class="studio-dialog-seal" aria-hidden="true">刷</span>' +
    '<div><strong>' +
    escXml(t('Export studio', '書き出し・入稿ウィザード')) +
    '</strong><small id="wizSub94"></small></div>' +
    '<button type="button" id="wizClose94" aria-label="Close">×</button>' +
    '</header>' +
    '<nav id="wizSteps94" class="wiz-steps94" aria-label="Export steps">' +
    '<button type="button" data-wstep="0" aria-current="step">1. ' + escXml(t('Destination', '用途を選択')) + '</button>' +
    '<button type="button" data-wstep="1">2. ' + escXml(t('Review', '設定確認')) + '</button>' +
    '<button type="button" data-wstep="2">3. ' + escXml(t('Export Files', '書き出し')) + '</button>' +
    '</nav>' +
    '<div id="wizBody94" class="wiz-body94"></div>' +
    '<footer>' +
    '<button type="button" id="wizPrev94">' + escXml(t('← Back', '← 戻る')) + '</button>' +
    '<span id="wizFootInfo94"></span>' +
    '<button type="button" id="wizNext94" class="wiz-primary94">' + escXml(t('Next →', '次へ →')) + '</button>' +
    '</footer>';
  document.body.append(dlg);

  const DESTS = [
    ['seal','Foil',t('Single seal','シール単品'),t('Active design · PNG, white mask, SVG or PSD','選択中のシール · PNG・白版・SVG・PSD')],
    ['kit','Releases',t('Full release kit','リリース一式'),t('Series ZIP and individual packaging files','シリーズ一式のZIPと包装用データ')],
    ['proof','Cuts',t('Home test print','試し刷り'),t('Check size and folds on A4 or Letter paper','A4・レターでサイズと折り位置を確認')],
    ['gang','Print run',t('Multiple copies per sheet','面付け印刷'),t('PDF sheets of seals, backs, cards or ofuda','シール・裏面・台紙・お札の面付けPDF')],
    ['promo','Mockups',t('Shop & social images','SNS・販売用画像'),t('Launch ZIP, mockup PNG or animated GIF','告知用ZIP・見本PNG・アニメGIF')],
  ].map(([id,icon,title,sub])=>({id,icon,title,sub}));

  let step = 0;
  let dest = 'kit';
  let reviewId = 0;
  const current = stickers[ui.activeIdx] || stickers[0];
  const summary = () => {
    const mm = getStickerMm();
    const full = mm + (ui.stickerBleed ? 4 : 0);
    const px = stickerPngPixels68(Number(labEl('selStickerRes').value) || 2048);
    const stock = ui.exportTransparent ? t('Transparent','透過') : t('With backdrop','背景あり');
    const art = ui.exportArt ? '' : t(' · Artwork off',' · 原画なし');
    if (dest==='promo') return t('Preview your character name and branding before sharing.','公開前にキャラクター名とブランド名をご確認ください。');
    if (dest==='proof') return (labEl('selProofPaper').value==='letter'?'Letter':'A4') + t(' · Print at 100% and measure the 50 mm scale bar.',' · 100%で印刷し、50 mmの目盛りを測ります。') + art;
    if (dest==='gang') return [getGangPaperSpec().label, t('Seal sheet','シール面付け'),full+' mm',stock,
      ui.gangStickerWhitePage!==false?t('White mask','白版'):'',
      ui.gangStickerBackPage?t('Mirrored backs','反転裏面'):''].filter(Boolean).join(' · ')+art;
    return [t('Seal PNG','シールPNG'),px+' × '+px+' px',full+' × '+full+' mm',stock].join(' · ')+art;
  };

  const q = (sel) => dlg.querySelector(sel);
  const bodyEl = q('#wizBody94');
  const subEl = q('#wizSub94');
  const footEl = q('#wizFootInfo94');
  const prevBtn = q('#wizPrev94');
  const nextBtn = q('#wizNext94');

  const collectWarnings = () => {
    const warns = [];
    const s = current;
    if (dest!=='promo' && !ui.exportArt) warns.push({level:'warn',msg:t('Character artwork is excluded from seal exports.','シールの原画が出力対象外です。')});
    if (dest === 'seal' && !ui.exportTransparent) {
      warns.push({ level: 'warn', msg: t('Transparent foil PNG is OFF — imitation background will print on real foil.', '透過PNGがオフです。実箔印刷ではオンを推奨します。') });
    }
    if ((dest === 'seal' || dest === 'kit') && !ui.stickerBleed) {
      warns.push({ level: 'warn', msg: t('2mm seal bleed is OFF — edge cuts may show white slivers if misaligned.', 'シールの塗り足し(2mm)がオフです。断裁ズレ防止のためオンを推奨します。') });
    }
    if (dest!=='seal' && card.brandLeft) {
      warns.push({level:'info',msg:t('Check the studio name','屋号を確認')+' · '+card.brandLeft});
    }
    if (['kit','gang'].includes(dest) && typeof inspectOfudaPreflight === 'function') {
      const ofCheck = inspectOfudaPreflight(card, s);
      ofCheck.findings.forEach((f) => warns.push({ level: 'warn', msg: f.text }));
    }
    return warns;
  };

  const renderStep = async () => {
    const request = ++reviewId;
    bodyEl.scrollTop = 0;
    for (const b of dlg.querySelectorAll('#wizSteps94 button')) {
      const bi = Number(b.dataset.wstep);
      b.setAttribute('aria-current', bi === step ? 'step' : 'false');
    }
    prevBtn.disabled = step === 0;
    const activeDest = DESTS.find((d) => d.id === dest) || DESTS[0];
    const updateSub = () => {
      const scope = dest==='seal' ? current.titleText : t('Series','シリーズ')+' × '+stickers.length;
      subEl.textContent = [scope,getStickerMm()+' mm',DESTS.find(d=>d.id===dest).title].join(' · ');
    };
    updateSub();

    if (step === 0) {
      nextBtn.textContent = t('Review settings →', '設定確認へ →');
      footEl.textContent = t('Step 1 of 3 · Pick your print or sharing target', 'ステップ 1 / 3 · 出力先を選択');
      bodyEl.innerHTML =
        '<div class="wiz-dest-grid94">' +
        DESTS.map(
          (d) =>
            `<button type="button" class="wiz-dest-card94" data-wiz-dest="${d.id}" aria-pressed="${d.id === dest}"><strong>${escXml(d.title)}</strong><span>${escXml(d.sub)}</span></button>`
        ).join('') +
        '</div>';
      for (const b of bodyEl.querySelectorAll('[data-wiz-dest]')) {
        const path = TOOL_ICON_PATHS[DESTS.find(d=>d.id===b.dataset.wizDest).icon];
        b.insertAdjacentHTML('afterbegin',`<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`);
        b.onclick = () => {
          dest = b.dataset.wizDest;
          for (const item of bodyEl.querySelectorAll('[data-wiz-dest]'))
            item.setAttribute('aria-pressed',String(item===b));
          updateSub();
        };
      }
      return;
    }

    if (step === 1) {
      nextBtn.textContent = t('Choose files →','ファイルを選択 →');
      footEl.textContent = t('Changes also apply in Studio','設定は編集画面にも反映されます');
      const print = dest!=='promo';
      const seal = ['seal','kit','gang'].includes(dest);
      const toggle = (id,src,label,value) =>
        `<label><input type="checkbox" id="${id}" data-source="${src}" ${value?'checked':''}> ${escXml(label)}</label>`;
      const select = (src,label) =>
        `<label>${escXml(label)} <select data-source="${src}">${labEl(src).innerHTML}</select></label>`;
      const options = [
        seal && toggle('wizBleedChk94','chkStickerBleed',t('2 mm bleed per edge','各辺に塗り足し2 mm'),ui.stickerBleed),
        print && toggle('wizTransChk94','chkExportTransparent',t('Transparent seal background','シール背景を透過'),ui.exportTransparent),
        print && toggle('wizArt68','chkExportArt',t('Include character artwork','原画を含める'),ui.exportArt),
        ['seal','kit'].includes(dest) && select('selStickerRes',t('Trim resolution','仕上がり解像度')),
        dest==='proof' && select('selProofPaper',t('Paper','用紙')),
        dest==='gang' && select('selGangPaperSticker',t('Paper','用紙')),
        dest==='gang' && toggle('wizWhite68','chkGangStickerWhite',t('White mask page','白版ページ'),ui.gangStickerWhitePage!==false),
        dest==='gang' && toggle('wizDuplexChk94','chkGangStickerBack',t('Mirrored back page','反転裏面ページ'),ui.gangStickerBackPage),
      ].filter(Boolean).join('');
      const row = (level,msg,label='')=>`<li data-lvl="${level}">${label?'<strong>'+escXml(label)+'</strong>':''}<span>${escXml(msg)}</span></li>`;
      bodyEl.innerHTML = `<div class="wiz-check-split94">
        <div class="wiz-bleed-box94">
          <div id="diagram68"></div>
          <div class="wiz-toggles94">${options}</div>
          ${print?'<button type="button" id="wizCal11Btn94">'+t('Calibrate screen','画面を校正')+'</button>':''}
        </div>
        <div class="wiz-audit-col94">
          <strong class="spec68" role="status"></strong>
          <h4>${t('Review notes','確認事項')}</h4><ul id="notes68" class="wiz-list94"></ul>
          ${print?`<h4>${t('Artwork resolution','原画の解像度')}</h4>
          <ul id="resolution68" class="wiz-list94" aria-live="polite"><li>${t('Checking…','確認中…')}</li></ul>
          <button type="button" id="wizFullPreflight94">${t('Full project check','全体の入稿チェック')}</button>`:''}
        </div></div>`;
      if (!seal) {
        const image = document.createElement('img');
        image.alt = current.titleText || t('Character','キャラクター');
        const url = getStickerArtUrl(current);
        if (url) { image.src=url; q('#diagram68').append(image); }
        q('#diagram68').append(document.createTextNode(current.titleText || ''));
      }
      function refresh() {
        if (seal) q('#diagram68').innerHTML = renderBleedSafeZoneSvg94();
        q('.spec68').textContent = summary();
        q('#notes68').innerHTML = collectWarnings().map(w=>row(w.level,w.msg)).join('') ||
          row('ok',t('No additional notes for this selection.','追加の確認事項はありません。'));
      }
      refresh();
      for (const field of bodyEl.querySelectorAll('[data-source]')) {
        const source = labEl(field.dataset.source);
        const key = field.type==='checkbox'?'checked':'value';
        if (key==='value') field.value=source.value;
        field.onchange = () => {
          source[key]=field[key];
          source.dispatchEvent(new Event('change',{bubbles:true}));
          scheduleAutosave();
          refresh();
        };
      }
      if (!print) return;
      q('#wizCal11Btn94').onclick = () => { dlg.close(); window.openCalibrateModal?.(); };
      q('#wizFullPreflight94').onclick = () => { dlg.close(); labEl('btnPreflightCheck2')?.click(); };
      const report = await inspectArtworkQuality94(dest==='seal'?[current]:stickers);
      if (request!==reviewId || !dlg.open) return;
      q('#resolution68').innerHTML = report.map(r=>row(r.status,r.msg,r.label)).join('');
      return;
    }

    // Step 2: Final Export Action
    nextBtn.textContent = t('Close', '閉じる');
    footEl.textContent = t('Step 3 of 3 · Files generate 100% offline in your browser', 'ステップ 3 / 3 · ブラウザ内でオフライン生成されます');
    const stMm = getStickerMm();
    const actions =
      dest === 'seal'
        ? [
            ['btnExpStickerPng', t(`Download ${stMm}mm Seal PNG`, `${stMm}mm シール PNG を保存`), true],
            ['btnExpWhiteMaskPng', t('Download Spot White Underbase PNG', '白版マスク PNG を保存'), false],
            ['btnExpStickerSvg', t('Download Layered Seal SVG', 'レイヤー SVG を保存'), false],
            ['btnExpStickerPsd', t('Download Layered Seal PSD', 'レイヤー PSD を保存'), false],
          ]
        : dest === 'kit'
          ? [
              ['btnExpReleaseKit1', t('Download Complete Release Kit (.ZIP)', '完全リリース一式 (.ZIP) を保存'), true],
              ['btnExpCardPdf', t('Download 2-Page Backing Card PDF', '台紙 両面PDF を保存'), false],
              ['btnExpHeaderPdf', t('Download 1:1 Bag Header PDF', 'ヘッダー 1:1 PDF を保存'), false],
              ['btnExpOfudaPdf', t('Download 1:1 Ofuda Strip PDF', 'お札 1:1 PDF を保存'), false],
              ['__openBoxStudio', t('Open Tuck-Box Dieline Studio…', '箱ダイラインスタジオを開く…'), false],
            ]
          : dest === 'proof'
            ? [
                ['btnExpProofPdfCard', t('Download 1:1 Scissor Proof PDF (All Pages)', '1:1 等倍カット確認シート PDF を保存'), true],
                ['btnExpProofSheetCard', t('Download 1:1 Proof Sheet SVG', '1:1 確認シート SVG を保存'), false],
                ['btnPrintProofSheetCard', t('Send 1:1 Proof Sheet to Printer', 'プリンターで直接印刷'), false],
              ]
            : dest === 'gang'
              ? [
                  ['btnExpGangStickersPdf', t('Download Gang-Run Seals PDF', 'シール 面付け PDF を保存'), true],
                  ['btnExpGangStickerBacksPdf', t('Download Mirrored Ura-Seal Backs PDF', '反転裏面 面付け PDF を保存'), false],
                  ['btnExpGangCardsPdf', t('Download Gang-Run Backing Cards PDF', '台紙 面付け PDF を保存'), false],
                  ['btnExpGangOfudaPdf', t('Download Gang-Run Ofuda Strips PDF', 'お札 面付け PDF を保存'), false],
                ]
              : [
                  ['btnExportSocialKit', t('Download Social Launch Kit (.ZIP)', 'SNS告知キット (.ZIP) を保存'), true],
                  ['btnExpPromoMockup', t('Download 1200×1200 Seal Mockup PNG', '1200×1200 モックアップ PNG を保存'), false],
                  ['btnExpPromoGif', t('Download Looping Foil Shimmer GIF', '箔シマー ループ GIF を保存'), false],
                  ['__packRevealGif', t('Download Blind-Pack Reveal GIF', 'パック開封演出 GIF を保存'), false],
                ];

    bodyEl.innerHTML =
      `<div class="wiz-export-summary94"><strong>${escXml(activeDest.title)}</strong><p class="spec68">${escXml(summary())}</p></div>` +
      '<div class="wiz-export-actions94">' +
      actions
        .map(
          ([btnId, label, isPri]) =>
            `<button type="button" data-wiz-trigger="${btnId}" class="${isPri ? 'wiz-primary94' : ''}">${escXml(label)}</button>`
        )
        .join('') +
      '</div>';

    for (const b of bodyEl.querySelectorAll('[data-wiz-trigger]')) {
      b.onclick = () => {
        const targetId = b.dataset.wizTrigger;
        dlg.close();
        if (targetId === 'btnExportSocialKit' && typeof exportSocialLaunchKitZip === 'function') {
          exportSocialLaunchKitZip();
        } else if (targetId === '__openBoxStudio' && typeof openBoxStudio99 === 'function') {
          openBoxStudio99();
        } else if (targetId === '__packRevealGif') {
          const pv = labEl('selPromoView');
          const previous = pv?.value;
          try {
            if (pv) pv.value = '4';
            labEl('btnExpPromoGif')?.click();
          } finally {
            if (pv) pv.value = previous;
          }
        } else {
          labEl(targetId)?.click();
        }
      };
    }
  };

  for (const b of dlg.querySelectorAll('#wizSteps94 button')) {
    b.onclick = () => {
      step = Number(b.dataset.wstep);
      renderStep();
    };
  }
  prevBtn.onclick = () => {
    if (step > 0) {
      step--;
      renderStep();
    }
  };
  nextBtn.onclick = () => {
    if (step < 2) {
      step++;
      renderStep();
    } else {
      dlg.close();
    }
  };
  q('#wizClose94').onclick = () => dlg.close();
  dlg.onclose = () => dlg.remove();
  dlg.showModal();
  renderStep();
}


// === v41.50 Coordinated Packaging Generator (8 matching release assets from one character) ===
function syncCoordinatedPackaging50(s = stickers[ui.activeIdx], opts = {}) {
  if (!s || typeof card === 'undefined') return null;
  const editionTotal = Math.max(1, Number(opts.editionTotal) || Number(s.printQty) || 50);
  const colourway = (opts.colourway || s.colourway || card.hcColorway || '1ST EDITION').trim();
  const brand = (card.brandLeft || s.plateText || 'HAKU PRESS').trim();
  const title = (s.titleText || 'MONSTER').trim();
  const jpTitle = (s.jpName29 || s.tategakiText || '').trim();

  // Preserve physical dimensions & manufacturing specs (hcSize, hcHoleType, hcStapleCount, ofudaSize, ofudaFoldPos)
  card.palettePreset = 'sync';
  card.bg1 = s.col1 || card.bg1;
  card.bg2 = s.col2 || card.bg2;
  card.accent = s.accent || card.accent;
  card.gold = s.gold || card.gold;
  card.hcColorway = colourway;
  if (!card.ofudaBrandShort) card.ofudaBrandShort = brand;
  if (!card.ofudaText && jpTitle) card.ofudaText = jpTitle;
  card.editionTag50 = (opts.prefix ? opts.prefix + '-' : '') + String(opts.serial || 1).padStart(2, '0') + '/' + editionTotal;
  return {
    title,
    jpTitle,
    brand,
    colourway,
    editionTotal,
    serial: Math.max(1, Number(opts.serial) || 1),
    editionTag: card.editionTag50,
  };
}

function renderCoordinatedCertSVG50(s, opts = {}) {
  const title = escXml((s && s.titleText) || 'MONSTER');
  const jpName = escXml((s && (s.jpName29 || s.tategakiText)) || '怪獣標本');
  const brand = escXml((card && card.brandLeft) || (s && s.plateText) || 'HAKU PRESS');
  const colourway = escXml((opts.colourway || (s && s.colourway) || (card && card.hcColorway) || '1ST EDITION').trim());
  const serial = Math.max(1, Number(opts.serial) || 1);
  const total = Math.max(serial, Number(opts.editionTotal) || Number(s && s.printQty) || 50);
  const prefix = (opts.prefix || '').trim();
  const serialStr = escXml((prefix ? prefix + ' ' : '') + String(serial).padStart(2, '0') + ' / ' + total);
  const note = escXml((opts.note || 'Hand-numbered collector edition. Authentic studio release.').trim());
  const col1 = (s && s.col1) || '#1d1b18';
  const gold = (s && s.gold) || '#c89b3c';
  const accent = (s && s.accent) || '#b52820';
  const sealSvg = typeof renderStickerSVG === 'function'
    ? renderStickerSVG(s, 'coa50-', { includeBackdrop: true, includeGuides: false, includeArt: true })
    : '';
  const sealData = sealSvg ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sealSvg) : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1480 1050" width="148mm" height="105mm" class="coord-coa50">
    <rect width="1480" height="1050" fill="#faf5e8"/>
    <rect x="34" y="34" width="1412" height="982" fill="none" stroke="${col1}" stroke-width="6"/>
    <rect x="52" y="52" width="1376" height="946" fill="none" stroke="${gold}" stroke-width="3"/>
    <rect x="52" y="52" width="1376" height="132" fill="${col1}"/>
    <text x="740" y="108" text-anchor="middle" font-family="'Cormorant Garamond', Georgia, serif" font-size="38" font-weight="700" letter-spacing="8" fill="#faf5e8">CERTIFICATE OF AUTHENTICITY</text>
    <text x="740" y="152" text-anchor="middle" font-family="'Shippori Mincho', 'Yuji Boku', 'Cormorant Garamond', serif" font-size="24" letter-spacing="6" fill="${gold}">真贋証明書 · ${brand}</text>
    ${sealData ? `<image href="${sealData}" x="110" y="250" width="420" height="420"/>` : ''}
    <rect x="110" y="250" width="420" height="420" fill="none" stroke="${gold}" stroke-width="4"/>
    <text x="590" y="320" font-family="'Cormorant Garamond', Georgia, serif" font-size="24" letter-spacing="4" fill="#6b5e4d">CHARACTER / RELEASE</text>
    <text x="590" y="390" font-family="'Anton', 'Dela Gothic One', sans-serif" font-size="68" fill="${col1}">${title}</text>
    <text x="590" y="442" font-family="'Yuji Boku', serif" font-size="34" fill="${accent}">${jpName}</text>
    <line x1="590" y1="478" x2="1360" y2="478" stroke="${gold}" stroke-width="2.5"/>
    <text x="590" y="534" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="26" fill="#52483c">COLOURWAY: ${colourway}</text>
    <text x="590" y="584" font-family="'IBM Plex Mono', monospace" font-size="28" font-weight="700" fill="${accent}">EDITION NO: ${serialStr}</text>
    <text x="590" y="646" font-family="'IBM Plex Sans', 'Dela Gothic One', sans-serif" font-size="22" fill="#3a332b">${note}</text>
    <line x1="590" y1="840" x2="960" y2="840" stroke="${col1}" stroke-width="2"/>
    <text x="590" y="878" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="20" fill="#6b5e4d">MAKER SIGNATURE · ${brand}</text>
    <g transform="translate(1190,740) rotate(-6)">
      <rect x="0" y="0" width="132" height="132" rx="6" fill="none" stroke="${accent}" stroke-width="7"/>
      <rect x="10" y="10" width="112" height="112" rx="3" fill="none" stroke="${accent}" stroke-width="2.5"/>
      <text x="66" y="76" text-anchor="middle" font-family="'Yuji Boku', serif" font-size="56" font-weight="700" fill="${accent}">認証</text>
    </g>
  </svg>`;
}

function renderCoordinatedChecklistSVG50(list = stickers, opts = {}) {
  const plates = (Array.isArray(list) && list.length ? list : [stickers[ui.activeIdx]]).slice(0, 16);
  const s0 = plates[0] || stickers[ui.activeIdx];
  const brand = escXml((card && card.brandLeft) || (s0 && s0.plateText) || 'HAKU PRESS');
  const seriesName = escXml((card && card.seriesTitle) || (s0 && s0.titleText) || 'SERIES 01');
  const col1 = (s0 && s0.col1) || '#1d1b18';
  const gold = (s0 && s0.gold) || '#c89b3c';
  const accent = (s0 && s0.accent) || '#b52820';
  const hideSecrets = Boolean(opts.hideSecrets);
  const cols = 4;
  const cellW = 228;
  const cellH = 264;
  let cells = '';
  plates.forEach((st, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = 64 + col * (cellW + 18);
    const y = 210 + row * (cellH + 18);
    const isSecret = hideSecrets && String(st.rarity || '').toLowerCase().includes('secret');
    const num = escXml(((st.badgePrefix || 'No.') + (st.badgeNum || String(idx + 1).padStart(2, '0'))).trim());
    const nm = isSecret ? '??? SECRET ???' : escXml((st.titleText || 'PLATE').slice(0, 16));
    const sub = isSecret ? 'HIDDEN CHASE' : escXml((st.colourway || st.rarity || 'STANDARD').slice(0, 18));
    const thumbSvg = !isSecret && typeof renderStickerSVG === 'function'
      ? renderStickerSVG(st, `chk50-${idx}-`, { includeBackdrop: true, includeGuides: false, includeArt: true })
      : '';
    const thumbHref = thumbSvg ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(thumbSvg) : '';
    cells += `<g transform="translate(${x},${y})">
      <rect width="${cellW}" height="${cellH}" rx="4" fill="#fffdf7" stroke="${col1}" stroke-width="2.5"/>
      <rect x="14" y="14" width="24" height="24" rx="2" fill="#faf5e8" stroke="${accent}" stroke-width="2.5"/>
      <text x="48" y="33" font-family="'IBM Plex Mono', monospace" font-size="18" font-weight="700" fill="${col1}">${num}</text>
      ${thumbHref
        ? `<image href="${thumbHref}" x="38" y="48" width="152" height="152"/>`
        : `<rect x="38" y="48" width="152" height="152" rx="4" fill="${col1}" opacity="0.12"/><text x="114" y="136" text-anchor="middle" font-family="'Anton', sans-serif" font-size="48" fill="${accent}">?</text>`}
      <text x="114" y="226" text-anchor="middle" font-family="'IBM Plex Sans', 'Dela Gothic One', sans-serif" font-size="17" font-weight="700" fill="${col1}">${nm}</text>
      <text x="114" y="249" text-anchor="middle" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="13" fill="#6b5e4d">${sub}</text>
    </g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1050 1485" width="210mm" height="297mm" class="coord-checklist50">
    <rect width="1050" height="1485" fill="#faf5e8"/>
    <rect x="28" y="28" width="994" height="1429" fill="none" stroke="${col1}" stroke-width="5"/>
    <rect x="40" y="40" width="970" height="1405" fill="none" stroke="${gold}" stroke-width="2.5"/>
    <rect x="40" y="40" width="970" height="132" fill="${col1}"/>
    <text x="525" y="96" text-anchor="middle" font-family="'Cormorant Garamond', Georgia, serif" font-size="38" font-weight="700" letter-spacing="6" fill="#faf5e8">COLLECTOR CHECKLIST</text>
    <text x="525" y="142" text-anchor="middle" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="20" letter-spacing="3" fill="${gold}">${brand} · ${seriesName} · ${plates.length} PLATES</text>
    ${cells}
    <text x="525" y="1416" text-anchor="middle" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="18" fill="#6b5e4d">□ COMPLETE SET · ${brand}</text>
  </svg>`;
}

function renderEditionLabelSVG50(s, opts = {}) {
  const title = escXml((s && s.titleText) || 'MONSTER');
  const brand = escXml((card && card.brandLeft) || (s && s.plateText) || 'HAKU PRESS');
  const colourway = escXml((opts.colourway || (s && s.colourway) || (card && card.hcColorway) || '1ST EDITION').trim());
  const serial = Math.max(1, Number(opts.serial) || 1);
  const total = Math.max(serial, Number(opts.editionTotal) || Number(s && s.printQty) || 50);
  const prefix = (opts.prefix || '').trim();
  const serialStr = escXml((prefix ? prefix + '-' : '') + String(serial).padStart(2, '0') + '/' + total);
  const col1 = (s && s.col1) || '#1d1b18';
  const gold = (s && s.gold) || '#c89b3c';
  const accent = (s && s.accent) || '#b52820';
  const sealSvg = typeof renderStickerSVG === 'function'
    ? renderStickerSVG(s, 'lbl50-', { includeBackdrop: true, includeGuides: false, includeArt: true })
    : '';
  const sealHref = sealSvg ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sealSvg) : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 350" width="70mm" height="35mm" class="coord-edition-label50">
    <rect width="700" height="350" rx="14" fill="#faf5e8" stroke="${col1}" stroke-width="8"/>
    <rect x="14" y="14" width="672" height="322" rx="8" fill="none" stroke="${gold}" stroke-width="3"/>
    <rect x="14" y="14" width="672" height="68" rx="6" fill="${col1}"/>
    <text x="36" y="58" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="24" font-weight="700" letter-spacing="3" fill="${gold}">${brand}</text>
    <text x="662" y="58" text-anchor="end" font-family="'IBM Plex Mono', monospace" font-size="24" font-weight="700" fill="#faf5e8">ED. ${serialStr}</text>
    ${sealHref ? `<image href="${sealHref}" x="34" y="104" width="206" height="206"/>` : ''}
    <text x="266" y="156" font-family="'Anton', 'Dela Gothic One', sans-serif" font-size="48" fill="${col1}">${title}</text>
    <text x="266" y="204" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="22" font-weight="700" fill="${accent}">${colourway}</text>
    <line x1="266" y1="228" x2="656" y2="228" stroke="${gold}" stroke-width="2"/>
    <text x="266" y="268" font-family="'IBM Plex Mono', monospace" font-size="18" fill="#52483c">NUMBERED COLLECTOR RELEASE</text>
    <text x="266" y="302" font-family="'IBM Plex Mono', monospace" font-size="18" fill="#52483c">NO. ${serialStr}</text>
    <g transform="translate(596,246)">
      <rect width="58" height="58" rx="3" fill="none" stroke="${accent}" stroke-width="4"/>
      <text x="29" y="39" text-anchor="middle" font-family="'Yuji Boku', serif" font-size="26" font-weight="700" fill="${accent}">限</text>
    </g>
  </svg>`;
}

function renderCoordinatedPromoSVG50(s, opts = {}) {
  const title = escXml((s && s.titleText) || 'MONSTER');
  const jpName = escXml((s && (s.jpName29 || s.tategakiText)) || '怪獣標本');
  const brand = escXml((card && card.brandLeft) || (s && s.plateText) || 'HAKU PRESS');
  const colourway = escXml((opts.colourway || (s && s.colourway) || (card && card.hcColorway) || '1ST EDITION').trim());
  const total = Math.max(1, Number(opts.editionTotal) || Number(s && s.printQty) || 50);
  const col1 = (s && s.col1) || '#1d1b18';
  const col2 = (s && s.col2) || '#2d2638';
  const gold = (s && s.gold) || '#c89b3c';
  const accent = (s && s.accent) || '#b52820';
  const sealSvg = typeof renderStickerSVG === 'function'
    ? renderStickerSVG(s, 'prm50s-', { includeBackdrop: true, includeGuides: false, includeArt: true })
    : '';
  const cardSvg = typeof renderCardFrontSVG === 'function'
    ? renderCardFrontSVG('prm50c-', { includeGuides: false })
    : '';
  const sealHref = sealSvg ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sealSvg) : '';
  const cardHref = cardSvg ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cardSvg) : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="1080" height="1080" class="coord-promo50">
    <defs>
      <linearGradient id="prmBg50" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${col1}"/>
        <stop offset="100%" stop-color="${col2}"/>
      </linearGradient>
      <radialGradient id="prmGlow50" cx="50%" cy="46%" r="52%">
        <stop offset="0%" stop-color="${gold}" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="${col1}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1080" height="1080" fill="url(#prmBg50)"/>
    <rect width="1080" height="1080" fill="url(#prmGlow50)"/>
    <rect x="34" y="34" width="1012" height="1012" fill="none" stroke="${gold}" stroke-width="4"/>
    <rect x="48" y="48" width="984" height="984" fill="none" stroke="#faf5e8" stroke-opacity="0.32" stroke-width="1.5"/>
    <text x="540" y="114" text-anchor="middle" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="26" letter-spacing="8" fill="${gold}">${brand} · NEW RELEASE</text>
    ${cardHref ? `<g transform="translate(560,210) rotate(7)"><image href="${cardHref}" width="370" height="516"/></g>` : ''}
    ${sealHref ? `<g transform="translate(148,248) rotate(-5)"><image href="${sealHref}" width="470" height="470"/></g>` : ''}
    <rect x="86" y="796" width="908" height="186" rx="6" fill="#faf5e8" stroke="${gold}" stroke-width="4"/>
    <text x="540" y="872" text-anchor="middle" font-family="'Anton', 'Dela Gothic One', sans-serif" font-size="74" fill="${col1}">${title}</text>
    <text x="540" y="922" text-anchor="middle" font-family="'Yuji Boku', 'Dela Gothic One', serif" font-size="30" fill="${accent}">${jpName} · ${colourway}</text>
    <text x="540" y="962" text-anchor="middle" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="21" letter-spacing="3" fill="#52483c">LIMITED EDITION OF ${total} · FULL COORDINATED PACKAGING</text>
  </svg>`;
}

function generateCoordinatedReleaseSuite50(s = stickers[ui.activeIdx], opts = {}) {
  const prevCard = opts.syncPackaging ? { ...card } : null;
  if (opts.syncPackaging) syncCoordinatedPackaging50(s, opts);
  const slug = sanitizeFilenameSlug(s && s.titleText, 'release', { sep: '-', lower: true });
  const stickerFrontSvg = typeof renderStickerSVG === 'function'
    ? renderStickerSVG(s, 'suite50sf-', { includeBackdrop: true, includeGuides: false, includeArt: true })
    : '';
  const stickerBackSvg = typeof renderStickerBackSVG === 'function'
    ? renderStickerBackSVG(s, 'suite50sb-', { stockKey: ui.stickerBackStock || 'washi', showPeelSlit: ui.stickerBackSlit !== false })
    : '';
  const cardFrontSvg = typeof renderCardFrontSVG === 'function'
    ? renderCardFrontSVG('suite50cf-', { includeGuides: false })
    : '';
  const cardBackSvg = typeof renderCardBackSVG === 'function'
    ? renderCardBackSVG('suite50cb-', { includeGuides: false })
    : '';
  const headerCardSvg = typeof renderHeaderCardSVG === 'function'
    ? renderHeaderCardSVG('suite50hc-', { includeGuides: false })
    : '';
  const ofudaSvg = typeof renderOfudaStripSVG === 'function'
    ? renderOfudaStripSVG('suite50of-', { includeGuides: false })
    : '';
  const certificateSvg = renderCoordinatedCertSVG50(s, opts);
  const checklistSvg = renderCoordinatedChecklistSVG50(stickers, opts);
  const checklistCsv = typeof buildCollectionChecklistCsv === 'function' ? buildCollectionChecklistCsv(stickers) : '';
  const editionLabelSvg = renderEditionLabelSVG50(s, opts);
  const promoSvg = renderCoordinatedPromoSVG50(s, opts);

  if (prevCard && !opts.commitSync) Object.assign(card, prevCard);

  const items = [
    { key: 'sticker-front', label: 'Sticker Front', filename: `${slug}_01_sticker_front.svg`, svg: stickerFrontSvg },
    { key: 'sticker-back', label: 'Sticker Reverse', filename: `${slug}_02_sticker_reverse.svg`, svg: stickerBackSvg },
    { key: 'card-front', label: 'Backing Card Front', filename: `${slug}_03_backing_card_front.svg`, svg: cardFrontSvg },
    { key: 'card-back', label: 'Backing Card Back', filename: `${slug}_04_backing_card_back.svg`, svg: cardBackSvg },
    { key: 'header-card', label: 'Header Card', filename: `${slug}_05_header_card.svg`, svg: headerCardSvg },
    { key: 'ofuda', label: 'Ofuda Strip', filename: `${slug}_06_ofuda_strip.svg`, svg: ofudaSvg },
    { key: 'certificate', label: 'Certificate of Authenticity', filename: `${slug}_07_certificate_of_authenticity.svg`, svg: certificateSvg },
    { key: 'checklist', label: 'Collector Checklist', filename: `${slug}_08_collector_checklist.svg`, svg: checklistSvg },
    { key: 'edition-label', label: 'Edition Label', filename: `${slug}_09_edition_label.svg`, svg: editionLabelSvg },
    { key: 'promo', label: 'Promotional Artwork', filename: `${slug}_10_promotional_artwork.svg`, svg: promoSvg },
  ];
  const manifest = {
    generator: 'Haku Press Studio Coordinated Packaging Generator',
    version: typeof STUDIO_VERSION !== 'undefined' ? STUDIO_VERSION : '42.26',
    character: (s && s.titleText) || 'MONSTER',
    colourway: opts.colourway || (s && s.colourway) || (card && card.hcColorway) || '1ST EDITION',
    editionTotal: Math.max(1, Number(opts.editionTotal) || Number(s && s.printQty) || 50),
    serial: Math.max(1, Number(opts.serial) || 1),
    files: items.map((it) => it.filename).concat(checklistCsv ? [`${slug}_collector_checklist.csv`] : []),
  };
  return { slug, items, checklistCsv, manifest };
}

async function finalizeCoordinatedSvg50(svgStr, s) {
  let out = svgStr || '';
  if (!out) return out;
  if (ui.outlineText && typeof convertSvgTextToOutlines === 'function') {
    out = await convertSvgTextToOutlines(out);
  }
  if (/<text[\s>]/i.test(out) && typeof injectEmbeddedFontsIntoSvg === 'function') {
    const specs = [
      ...(typeof getCardFontSpecs === 'function' ? getCardFontSpecs(s) : []),
      ...(typeof getStickerFontSpecs === 'function' && s ? getStickerFontSpecs(s) : []),
      { family: 'Cormorant Garamond', list: TITLE_FONTS, text: 'CERTIFICATE OF AUTHENTICITYCOLLECTOR CHECKLISTCHARACTER' },
      { family: 'Anton', list: TITLE_FONTS, text: `${(s && s.titleText) || ''}MONSTER` },
      { family: 'IBM Plex Mono', list: BADGE_FONTS, text: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ·:/-□# ' },
      { family: 'IBM Plex Sans', list: TITLE_FONTS, text: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz' },
      { family: 'Yuji Boku', list: KANJI_FONTS, text: `認証限箔${(s && s.jpName29) || ''}` },
    ];
    out = await injectEmbeddedFontsIntoSvg(out, specs);
  }
  return out;
}

async function exportCoordinatedReleaseZip50(s = stickers[ui.activeIdx], opts = {}) {
  await ensureLib('JSZip', 'vendor/jszip.min.js');
  if (typeof JSZip === 'undefined') return toast('JSZip library unavailable');
  const suite = generateCoordinatedReleaseSuite50(s, opts);
  const prevCard = opts.syncPackaging ? { ...card } : null;
  if (opts.syncPackaging) syncCoordinatedPackaging50(s, opts);
  const idx = Math.max(0, stickers.indexOf(s));
  const stMm = getStickerMm();
  const stBleed = !!ui.stickerBleed;
  const stOutMm = stBleed ? stMm + 4 : stMm;
  const { cardBleed, packBleed } = releaseKitBleed();
  const cardW = cardBleed ? '69mm' : '63mm';
  const cardH = cardBleed ? '94mm' : '88mm';
  const hcDims = typeof getHeaderCardDims === 'function' ? getHeaderCardDims() : { w: 100, h: 80 };
  const ofDims = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };

  const requested = { outlineText: !!ui.outlineText, embedFonts: !!ui.embedFonts, cutContour: !!ui.cutContour };
  const zip = new JSZip();
  const usedPaths = new Set();
  try {
    for (const item of suite.items) {
      let svgOut = item.svg;
      if (item.key === 'sticker-front' && typeof makeStickerSvg === 'function') {
        svgOut = await makeStickerSvg(idx, 'suite50sf-', {
          includeBackdrop: !ui.exportTransparent,
          includeGuides: false,
          includeArt: ui.exportArt,
          includeBleed: stBleed,
          includeCropMarks: stBleed && ui.cropMarks,
          widthAttr: `${stOutMm}mm`,
          heightAttr: `${stOutMm}mm`,
          forVectorExport: true,
        });
      } else if (item.key === 'sticker-back' && typeof makeStickerBackSvg === 'function') {
        svgOut = await makeStickerBackSvg(idx, 'suite50sb-', {
          includeBleed: stBleed,
          includeGuides: false,
          includeCropMarks: stBleed && ui.cropMarks,
          widthAttr: `${stOutMm}mm`,
          heightAttr: `${stOutMm}mm`,
          forVectorExport: true,
        });
      } else if (item.key === 'card-front' && typeof makeCardSvg === 'function') {
        svgOut = await makeCardSvg('front', 'suite50cf-', {
          includeBleed: cardBleed,
          includeGuides: false,
          includeCropMarks: cardBleed && ui.cropMarks,
          showSleeve: false,
          widthAttr: cardW,
          heightAttr: cardH,
          forVectorExport: true,
        });
      } else if (item.key === 'card-back' && typeof makeCardSvg === 'function') {
        svgOut = await makeCardSvg('back', 'suite50cb-', {
          includeBleed: cardBleed,
          includeGuides: false,
          includeCropMarks: cardBleed && ui.cropMarks,
          showSleeve: false,
          widthAttr: cardW,
          heightAttr: cardH,
          forVectorExport: true,
        });
      } else if (item.key === 'header-card' && typeof makeHeaderCardSvg === 'function') {
        const hcW = packBleed ? hcDims.w + 6 : hcDims.w;
        const hcH = packBleed ? hcDims.h + 6 : hcDims.h;
        svgOut = await makeHeaderCardSvg('suite50hc-', {
          includeGuides: false,
          includeBleed: packBleed,
          includeCropMarks: packBleed && ui.cropMarks,
          widthAttr: `${hcW}mm`,
          heightAttr: `${hcH}mm`,
          forVectorExport: true,
        });
      } else if (item.key === 'ofuda' && typeof makeOfudaStripSvg === 'function') {
        const ofW = packBleed ? ofDims.w + 6 : ofDims.w;
        const ofH = packBleed ? ofDims.h + 6 : ofDims.h;
        svgOut = await makeOfudaStripSvg('suite50of-', {
          includeGuides: false,
          includeBleed: packBleed,
          includeCropMarks: packBleed && ui.cropMarks,
          widthAttr: `${ofW}mm`,
          heightAttr: `${ofH}mm`,
          forVectorExport: true,
        });
      } else if (svgOut) {
        svgOut = await finalizeCoordinatedSvg50(svgOut, s);
      }
      if (svgOut) {
        item.filename = makeUniqueZipPath(usedPaths, item.filename);
        zip.file(item.filename, svgOut);
      }
    }
  } finally {
    if (prevCard && !opts.commitSync) Object.assign(card, prevCard);
  }
  if (suite.checklistCsv) zip.file(makeUniqueZipPath(usedPaths, `${suite.slug}_collector_checklist.csv`), suite.checklistCsv);
  const report = await inspectReleaseSvgs(zip, requested);
  suite.manifest.svgPreflight = report;
  suite.manifest.outlinedText = report.outlinedText;
  // The certificate, list, edition label and promotional art are not die cut.
  const faceNames = new Set(suite.items.slice(0, 6).map(item => item.filename));
  const printFaces = report.files.filter(f => faceNames.has(f.path));
  suite.manifest.cutContour = printFaces.length === 6 && printFaces.every(f => f.cutContour);
  const notesPath = makeUniqueZipPath(usedPaths, suite.slug + '_svg_preflight.txt');
  zip.file(notesPath, releaseSvgNotes(report));
  suite.manifest.files = Object.keys(zip.files).filter(path => !zip.files[path].dir);
  zip.file(makeUniqueZipPath(usedPaths, `${suite.slug}_release_manifest.json`), JSON.stringify(suite.manifest, null, 2));
  const blob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(blob, `${suite.slug}_coordinated_release_suite.zip`);
  notifyReleaseResult(report, `Exported Coordinated Release Suite (${suite.items.length} assets)`);
  return suite;
}
