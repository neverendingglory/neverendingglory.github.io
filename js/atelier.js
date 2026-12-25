'use strict';
// traditional japanese motifs, colourways, and design lab helpers
// if godzilla can have 30+ suit variations, your sofubi line can have a few chase colours
const MOTIF_PATHS = {
  uroko: ['M0 100 50 0 100 100Z M25 50H75L50 100Z'],
  ichimatsu: ['M0 0H50V50H0Z M50 50H100V100H50Z', true],
  yagasuri: ['M0 0 50 30 100 0V35L50 65 0 35Z M50 0V100'],
  kagome: ['M50 2 96 76H4Z M4 24H96L50 98Z'],
  ajiro: [
    'M0 10H50M0 26H50M0 42H50M10 50V100M26 50V100M42 50V100M60 0V50M76 0V50M92 0V50M50 60H100M50 76H100M50 92H100',
  ],
  karakusa: [
    'M0 50Q30 50 35 25C40 0 4 5 15 25Q22 33 24 20M100 50Q70 50 65 75C60 100 96 95 85 75Q78 67 76 80M0 50H100M40 50Q40 10 80 14Q77 39 40 50Z',
  ],
  koiji: ['M0 0H100V100H0ZM0 50H100M25 0V50M75 50V100'],
  kumo: ['M5 70H78C103 70 96 40 75 48C86 19 41 7 37 36C7 24 0 49 27 50H58M25 83H91'],
  eye20: ['M3 50Q50 -12 97 50Q50 112 3 50ZM31 50A19 19 0 1 0 69 50A19 19 0 1 0 31 50M50 39V61'],
  teeth20: ['M5 6H45L22 80ZM55 6H95L78 80ZM28 94H72L50 36Z'],
  bone20: ['M19 43C-9 40 13 2 25 27C45 12 48 42 37 42L72 65C96 46 105 84 82 81C80 106 52 91 58 74Z'],
  web20: [
    'M0 0 100 100M0 100 100 0M50 0V100M0 50H100M50 10Q50 50 90 50Q50 50 50 90Q50 50 10 50Q50 50 50 10ZM0 0Q50 20 100 0Q80 50 100 100Q50 80 0 100Q20 50 0 0',
  ],
  ooze20: ['M0 10H100V41Q85 30 83 61C81 105 57 104 58 62C59 16 45 18 42 53Q31 101 19 55Q16 32 0 40Z'],
  fire20: [
    'M50 96C0 90 11 39 26 31Q26 62 41 54Q32 31 61 4Q52 27 76 42C113 84 63 95 50 96ZM43 91Q25 76 53 60Q50 65 62 76Q71 88 54 94',
  ],
  tentacle20: [
    'M4 97C35 -38 116 -3 90 49C80 73 54 62 57 40Q68 55 74 38C80 14 35 24 44 97ZM19 77L34 81M24 60L37 65',
  ],
  bolt20: ['M43 2H86L56 39H81L14 98L36 57H10Z', true],
  skull20: [
    'M27 69C-10 58 3 6 50 6C97 6 110 58 73 69V92H27ZM41 78V92M59 78V92M19 37 40 45 33 58 19 53ZM81 37 60 45 67 58 81 53ZM50 58 46 66H54Z',
  ],
  bat20: [
    'M50 40Q28 8 3 16Q19 32 8 61Q31 52 34 76Q45 68 50 91Q55 68 66 76Q69 52 92 61Q81 32 97 16Q72 8 50 40Z',
    true,
  ],
};
function renderMotifSvg(k, col) {
  const [d, solid] = MOTIF_PATHS[k];
  return `<path d="${d}" stroke="${col}" stroke-width="5" stroke-linejoin="round" fill="${solid ? col : 'none'}"/>`;
}
const CUSTOM_CUT_SHAPES = {
  bloom: 'Chrysanthemum',
  burst: 'Manga burst',
  scallop: 'Scalloped seal',
  hex: 'Hexagon',
  coffin: 'Coffin',
  arch: 'Arch',
  fan: 'Fan',
  torii: 'Shrine gate',
  torn: 'Torn paper',
};
function getCustomCutPoints(k, pad = 0) {
  let a = {
    hex: [
      [200, 0],
      [800, 0],
      [1000, 500],
      [800, 1000],
      [200, 1000],
      [0, 500],
    ],
    coffin: [
      [215, 0],
      [785, 0],
      [1000, 265],
      [787, 1000],
      [213, 1000],
      [0, 265],
    ],
    torii: [
      [0, 0],
      [500, 55],
      [1000, 0],
      [960, 145],
      [900, 145],
      [900, 245],
      [980, 245],
      [980, 330],
      [910, 330],
      [950, 1000],
      [50, 1000],
      [90, 330],
      [20, 330],
      [20, 245],
      [100, 245],
      [100, 145],
      [40, 145],
    ],
    fan: [
      [0, 240],
      [130, 100],
      [300, 28],
      [500, 0],
      [700, 28],
      [870, 100],
      [1000, 240],
      [705, 935],
      [500, 1000],
      [295, 935],
    ],
  }[k];
  if (k === 'arch')
    a = [
      [0, 1000],
      ...Array.from({ length: 81 }, (_, i) => [
        500 - 500 * Math.cos((i * Math.PI) / 80),
        410 - 410 * Math.sin((i * Math.PI) / 80),
      ]),
      [1000, 1000],
    ];
  if (k === 'torn')
    a = Array.from({ length: 100 }, (_, i) => {
      const d = (i % 25) * 40,
        j = 12 + 11 * Math.sin(441 * i);
      return [
        [d, j],
        [1000 - j, d],
        [1000 - d, 1000 - j],
        [j, 1000 - d],
      ][Math.floor(i / 25)];
    });
  if (!a)
    a = Array.from({ length: 320 }, (_, i) => {
      const t = (i * Math.PI) / 160,
        r =
          k === 'burst'
            ? i % 10 === 0
              ? 500
              : 418 + Math.abs(5 - (i % 10)) * 16
            : k === 'bloom'
              ? 455 + 42 * Math.cos(16 * t)
              : 470 + 28 * Math.cos(12 * t);
      return [500 + r * Math.cos(t), 500 + r * Math.sin(t)];
    });
  return a.map((pair) => pair.map((n) => +(pad + n * (1 - pad / 500)).toFixed(2)));
}
function isCustomCut(k) {
  return Object.hasOwn(CUSTOM_CUT_SHAPES, k);
}
function getCustomCutClipPath(k) {
  return (
    'clip-path:polygon(' +
    getCustomCutPoints(k)
      .map(([x, y]) => x / 10 + '% ' + y / 10 + '%')
      .join(',') +
    ');'
  );
}
const getActiveStickerArt = (s, size = 900) =>
  svgStringToCanvas(
    renderStickerSVG(s, 'proof20-' + ++pressSequence + '-', {
      includeBackdrop: true,
      widthAttr: size,
      heightAttr: size,
    }),
    size,
    size
  );
function svgToDataUrl(xml) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
}
function parseSvgString(body, box = '0 0 1000 1000') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="1000" height="1000">${body}</svg>`;
}
function serializeSvgNode(xml, name) {
  downloadBlob(new Blob([xml], { type: 'image/svg+xml' }), name + '.svg');
}
function loadImageElement(src) {
  const im = new Image();
  im.src = src;
  return im.decode().then(() => im);
}
function createCanvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
function downloadCanvasPng(c, name) {
  c.toBlob((blob) => downloadBlob(blob, name + '.png'));
}
function makeLabButton(name, fn) {
  const b = document.createElement('button');
  b.textContent = name;
  b.onclick = fn;
  return b;
}
function showLabError(e) {
  const a = labEl('message20');
  if (a) a.textContent = e.message || String(e);
  else toast(String(e));
}
function makeLabBlock(area, title, html) {
  area.innerHTML = `<div class="labArt"><div id="labPreviewBox" class="labThumb"></div><div class="lab-tools-col"><h3>${title}</h3>${html}<p role="status" id="message20"></p></div></div>`;
  return labEl('labPreviewBox');
}
function makeLabSelect(id, options) {
  return (
    '<select id="' +
    id +
    '">' +
    options.map((k) => '<option value="' + escXml(k) + '">' + escXml(k) + '</option>').join('') +
    '</select>'
  );
}
function makeLabRange(id, min, max, value) {
  return `<input id="${id}" type="range" min="${min}" max="${max}" value="${value}">`;
}
function applyBuilderHeadToSticker(s, assetId, builder) {
  s.artRawAssetId = s.artCleanAssetId = assetId;
  s.artEditedAssetId = s.artLibraryId = null;
  s.pressDepth = 'behind';
  s.pressMask = [];
  s.builder20 = builder;
  pressResetVector(s);
  fitDefaultHead(s);
}

function applyCustomArt(s, xml, builder = null) {
  const data = pressVector(svgToDataUrl(xml)).data;
  applyBuilderHeadToSticker(s, registerArtAsset(data), builder);
  labSave('Vector head applied');
}
const MONSTER_PARTS = {
  Head: ['Oni', 'Slime', 'Skull', 'Cat', 'Frog', 'Cyclops'],
  Horns: ['Twin', 'Crown', 'Antlers', 'None'],
  Eyes: ['Angry', 'Cyclops', 'Trio', 'Swarm', 'Sleepy'],
  Nose: ['Bat', 'Beak', 'Boar', 'Skull', 'None'],
  Mouth: ['Fangs', 'Block teeth', 'Grin', 'Scream', 'Wraparound'],
  Skin: ['Plain', 'Scales', 'Moon craters', 'Gill slits'],
  Hair: ['Bare', 'Flame crest', 'Shaggy fringe', 'Topknot'],
  Extras: ['Tentacles', 'Spikes', 'Ears', 'Bolts', 'None'],
};
function buildMonsterSvg(d) {
  const [skin, ink, light, hot] = d.colours;
  const path = (v, c = skin) => `<path d="${v}" fill="${c}"/>`;
  const oval = (x, y, r, h, c) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}"/>`;
  const pair = (g) => g + `<g transform="translate(1000 0) scale(-1 1)">${g}</g>`;
  const eye = (x, y, r) =>
    oval(x, y, r, r * 0.92, light) +
    oval(x, y, r * 0.53, r * 0.65, hot) +
    oval(x, y, r * 0.27, r * 0.43, ink) +
    oval(x - r * 0.23, y - r * 0.32, 11, 11, light);
  const teeth = Array.from({ length: 8 }, (_, i) => {
    const x = 245 + i * 64,
      y = 647 - 40 * Math.cos((Math.PI * (i + 0.5)) / 4);
    return d.Mouth.n === 0
      ? path(`M${x} ${y}l31 ${i === 0 || i === 7 ? 122 : 76} 32 -${i === 0 || i === 7 ? 122 : 76}Z`, light)
      : `<rect x="${x}" y="${y}" width="64" height="77" rx="14" fill="${light}"/>`;
  }).join('');
  const face = [
    'M500 156Q175 111 153 471L103 607Q118 757 255 774Q321 943 500 918Q679 943 745 774Q882 757 897 607L847 471Q825 111 500 156Z',
    'M500 85Q245 50 195 380C160 620 -20 726 155 838C284 930 287 803 312 867C358 997 443 911 482 920Q887 984 897 734C905 594 752 63 500 85Z',
    'M500 95C62 78 58 597 199 656L279 680L274 828Q500 984 726 828L721 680L801 656C942 597 938 78 500 95Z',
    'M154 75L376 208Q500 174 624 208L846 75L840 445Q999 875 500 916Q1 875 160 445Z',
    'M500 245C256 -18 89 210 148 448C-83 770 191 896 500 883C809 896 1083 770 852 448C911 210 744 -18 500 245Z',
    'M500 65C290 65 228 182 182 442Q2 906 500 934Q998 906 818 442C772 182 710 65 500 65Z',
  ];
  const groups = {
    Head:
      path(face[d.Head.n]) +
      pair(
        path('M209 529Q210 729 402 850Q180 784 209 529Z', hot) +
          oval(248, 533, 15, 22, light) +
          oval(300, 568, 10, 13, ink)
      ),
    Horns: [
      pair(
        path('M217 293Q99 122 196 29Q206 150 345 199Z', light) +
          path('M186 179L245 135M201 231L291 166', 'none')
      ),
      path('M270 242L309 53L406 156L500 20L594 156L691 53L730 242Z', hot),
      pair(
        path(
          'M207 332L141 180L45 137L52 92L144 130L157 32L200 40L184 169L258 103L280 131L211 212L279 273Z',
          light
        )
      ),
      '',
    ][d.Horns.n],
    Eyes: [
      pair(eye(344, 408, 105) + path('M192 288Q330 275 482 431L426 401Q241 358 192 288Z', ink)),
      eye(500, 385, 164),
      pair(eye(329, 427, 89)) + eye(500, 270, 81),
      pair(eye(267, 438, 72) + eye(387, 293, 74) + eye(430, 454, 58)),
      pair(path('M217 375Q328 472 444 384Q317 533 217 375Z', light)),
    ][d.Eyes.n],
    Nose: [
      path('M375 501L475 531L500 484L525 531L625 501Q597 616 500 593Q403 616 375 501Z', hot) +
        pair(oval(464, 555, 10, 18, ink)),
      path('M431 511Q500 429 569 511L500 635Z', hot),
      oval(500, 551, 115, 61, hot) + pair(oval(452, 550, 17, 27, ink)),
      pair(path('M477 494L433 566L485 567Z', ink)),
      '',
    ][d.Nose.n],
    Skin: [
      '',
      pair(
        Array.from({ length: 4 }, (_, i) =>
          path('M' + (201 + i * 12) + ' ' + (481 + 39 * i) + 'q35 54 70 0q-32 94 -70 0Z', i % 2 ? hot : light)
        ).join('')
      ),
      pair(
        oval(239, 522, 34, 27, hot) +
          oval(246, 516, 14, 10, ink) +
          oval(303, 567, 18, 22, light) +
          oval(282, 483, 12, 11, ink) +
          oval(380, 217, 23, 18, hot)
      ),
      pair(
        path(
          'M174 471Q227 521 300 501Q240 560 174 471ZM172 524Q238 578 321 544Q258 618 172 524ZM181 580Q236 617 314 594Q243 670 181 580Z',
          ink
        )
      ),
    ][d.Skin.n],
    Hair: [
      '',
      path(
        'M297 239Q234 180 283 71Q306 148 414 156Q389 65 526 15Q483 104 601 118L716 51Q692 254 539 272Z',
        hot
      ) + path('M376 214L473 166L505 219L618 163L554 249Z', light),
      path(
        'M143 382Q161 64 488 88Q770 52 865 367L730 275L763 352L597 237L544 374L477 243L316 342L339 258Z',
        ink
      ) + pair(path('M258 234Q312 121 471 132L353 171L364 192Z', hot)),
      oval(500, 92, 137, 72, ink) +
        oval(500, 140, 94, 29, hot) +
        path('M190 290Q212 129 500 159Q788 129 810 290Q628 182 500 309Q372 182 190 290Z', ink) +
        pair(path('M275 213Q365 166 473 194L337 215Z', light)),
    ][d.Hair.n],
    Mouth:
      d.Mouth.n === 4
        ? path('M108 545Q500 733 892 545Q859 896 500 877Q141 896 108 545Z', hot) +
          path('M139 598Q500 754 861 598Q767 857 500 837Q233 857 139 598Z', ink) +
          pair(
            Array.from({ length: 6 }, (_, i) => {
              const x = 500 - 57 * i,
                y = 674 - 2 * i * i;
              return path(
                'M' + x + ' ' + y + 'l-57 -' + (4 * i + 2) + 'q0 78 26 79q30 5 31 -' + (77 - 4 * i) + 'Z',
                light
              );
            }).join('') +
              path(
                'M499 823L499 763L440 765L433 817ZM432 817L427 754L371 753L365 800ZM364 800L352 740L296 733L310 777Z',
                light
              )
          )
        : d.Mouth.n === 3
          ? oval(500, 741, 137, 140, ink) + oval(500, 798, 109, 60, hot)
          : d.Mouth.n === 2
            ? path('M231 614Q500 803 769 614Q500 944 231 614Z', light)
            : path('M201 585Q500 736 799 585Q813 857 500 849Q187 857 201 585Z', ink) +
              oval(500, 795, 126, 43, hot) +
              teeth,
    Extras: pair(
      [
        path('M225 833C45 1002 -49 567 95 607C170 625 114 765 86 675C43 776 164 812 179 723Z', hot),
        path('M181 671L23 636L150 565L14 443L179 456L44 248L219 315Z', light),
        path('M195 607Q28 553 30 295L231 404Z'),
        path('M182 546H88V598H30V394H88V445H182Z', light),
        '',
      ][d.Extras.n]
    ),
  };
  return parseSvgString(
    `<g stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" stroke-width="15">` +
      ['Extras', 'Head', 'Skin', 'Horns', 'Hair', 'Eyes', 'Nose', 'Mouth']
        .map((key) => {
          const p = d[key];
          return `<g transform="translate(${500 + Number(p.x)} ${500 + Number(p.y)}) rotate(${Number(p.rot)}) scale(${Number(p.scale) / 100}) translate(-500 -500)">${groups[key]}</g>`;
        })
        .join('') +
      '</g>'
  );
}

function builder20(area, s) {
  const d = structuredClone(s.builder20 || { colours: ['#72c597', '#221935', '#fff0c4', '#e84b37'] });
  const keys = Object.keys(MONSTER_PARTS);
  keys.forEach((key) => (d[key] ??= { n: 0, x: 0, y: 0, scale: 100, rot: 0 }));
  const pic = makeLabBlock(
    area,
    'Monster builder',
    '<div class="ink-preview-chip">' +
      d.colours
        .map((c, i) => `<input type="color" aria-label="Ink ${i + 1}" value="${escXml(c)}">`)
        .join('') +
      '</div>' +
      keys
        .map(
          (k) =>
            `<div class="lab-row"><label>${k}</label>${makeLabSelect('piece' + k, MONSTER_PARTS[k])}<label><input type="checkbox" id="pin${k}"> Lock</label></div>`
        )
        .join('') +
      '<p>Choose a part in Adjust and drag on the head to move it.</p><button id="mutate20">Mutate</button><hr><label>Adjust ' +
      makeLabSelect('adjust20', keys) +
      '</label>' +
      ['x', 'y', 'scale', 'rot']
        .map(
          (k, i) =>
            `<label class="lab-row">${['X', 'Y', 'Size', 'Rotation'][i]} ${makeLabRange('p20' + k, k === 'scale' ? 30 : -160, 160, 0)}</label>`
        )
        .join('') +
      '<button id="saveMonster20">Head SVG</button><button class="primary" id="useMonster20">Apply artwork</button>'
  );
  const draw = () => (pic.innerHTML = buildMonsterSvg(d));
  pic.style.touchAction = 'none';
  let drag;
  pic.onpointerdown = (e) => {
    const key = labEl('adjust20').value;
    if (labEl('pin' + key).checked || drag) return;
    const g = pic.querySelector('svg').getScreenCTM().inverse();
    drag = {
      id: e.pointerId,
      g,
      key,
      start: new DOMPoint(e.clientX, e.clientY).matrixTransform(g),
      ...{ x: d[key].x, y: d[key].y },
    };
    pic.setPointerCapture(e.pointerId);
  };
  pic.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(drag.g);
    for (const k of ['x', 'y'])
      d[drag.key][k] = clampNumber(Math.round(drag[k] + pt[k] - drag.start[k]), -160, 160);
    sync();
    draw();
  };
  pic.onlostpointercapture = () => (drag = null);
  const part = labEl('adjust20');
  const sync = () =>
    ['x', 'y', 'scale', 'rot'].forEach((k) => {
      const el = labEl('p20' + k);
      el.value = d[part.value][k];
      el.oninput = () => {
        d[part.value][k] = Number(el.value);
        draw();
      };
    });
  part.onchange = sync;
  sync();
  area.querySelectorAll('.ink-preview-chip input').forEach(
    (el, i) =>
      (el.oninput = () => {
        d.colours[i] = el.value;
        draw();
      })
  );
  keys.forEach((key) => {
    const el = labEl('piece' + key);
    el.selectedIndex = d[key].n;
    el.onchange = () => {
      d[key].n = el.selectedIndex;
      part.value = key;
      sync();
      draw();
    };
  });
  labEl('mutate20').onclick = () => {
    for (const k of keys)
      if (!labEl('pin' + k).checked)
        labEl('piece' + k).selectedIndex = d[k].n = Math.floor(Math.random() * MONSTER_PARTS[k].length);
    draw();
  };
  labEl('saveMonster20').onclick = () =>
    serializeSvgNode(
      pressVector(svgToDataUrl(buildMonsterSvg(d)))
        .place(1000)
        .replace(' x="-500" y="-500"', ''),
      pressName(s, ui.activeIdx) + '_monster'
    );
  labEl('useMonster20').onclick = () => applyCustomArt(s, buildMonsterSvg(d), d);
  draw();
}
function renderVectorPanel(area, s) {
  const url = getStickerArtUrl(s);
  if (!isPressSvg(url)) {
    area.innerHTML =
      '<p>Import an SVG with Add Head, use Monster builder or trace a bitmap in Artwork first.</p>';
    return;
  }
  const root = new DOMParser().parseFromString(
    decodeURIComponent(pressVector(url).data.split(',')[1]),
    'image/svg+xml'
  ).documentElement;
  const pieces = Array.from(root.querySelectorAll('path,circle,ellipse,rect,polygon,polyline,line'));
  const pic = makeLabBlock(
    area,
    'Vector editor',
    '<p>Select a shape on the head or choose its number. Replacement colours affect matching flat fills and strokes.</p><div class="ink-preview-chip" id="inks20"></div><label>Shape <input type="number" min="1" max="' +
      pieces.length +
      '" id="node20" value="1"> / ' +
      pieces.length +
      '</label><div class="lab-row">Fill <input id="fill20" type="color"> Stroke <input id="stroke20" type="color"><label>Width <input type="number" min="0" max="150" step="0.5" id="width20"></label></div><label class="lab-row">X ' +
      makeLabRange('vx20', -250, 250, 0) +
      '</label><label class="lab-row">Y ' +
      makeLabRange('vy20', -250, 250, 0) +
      '</label><label class="lab-row">Scale ' +
      makeLabRange('vs20', 10, 250, 100) +
      '</label><label class="lab-row">Rotation ' +
      makeLabRange('vr20', -180, 180, 0) +
      '</label><button id="hide20">Hide / show</button><button id="reset20">Reset</button><button id="download20">Head SVG</button><button id="apply20" class="primary">Apply artwork</button>'
  );
  const xml = () => new XMLSerializer().serializeToString(root);
  const c = createCanvas(1).getContext('2d');
  function colour(v) {
    c.fillStyle = '#000000';
    c.fillStyle = v || '#000000';
    return c.fillStyle;
  }
  const styles = new Map();
  for (const node of root.querySelectorAll('[fill],[stroke]'))
    for (const k of ['fill', 'stroke']) {
      const v = node.getAttribute(k);
      if (!v || v === 'none') continue;
      const key = colour(v);
      if (!styles.has(key)) styles.set(key, []);
      styles.get(key).push([node, k]);
    }
  const moves = pieces.map((n) => ({ pre: n.getAttribute('transform') || '', vx: 0, vy: 0, vs: 100, vr: 0 }));
  let i = 0;
  const geometry = document.createElement('textarea');
  geometry.setAttribute('aria-label', 'Path coordinates');
  geometry.rows = 3;
  const change = makeLabButton('Update path', () => {
    const d = geometry.value.trim();
    if (!/^[Mm][MmLlHhVvCcSsQqTtAaZzEe0-9.,+\s-]+$/.test(d))
      return showLabError(Error('Enter SVG path data starting with M.'));
    try {
      new Path2D(d);
      pieces[i].setAttribute('d', d);
      choose(i);
    } catch (e) {
      showLabError(e);
    }
  });
  labEl('hide20').before(geometry, change);
  const sel = 'path,circle,ellipse,rect,polygon,polyline,line';
  function draw() {
    pic.innerHTML = xml();
    const live = pic.querySelectorAll(sel);
    live[i]?.setAttribute('style', 'filter:drop-shadow(0px 0px 4px #fa0)');
    bindVectorCurveEditor(pic, pieces[i], live[i], geometry, draw);
    pic.onclick = (e) => {
      const j = Array.prototype.indexOf.call(live, e.target);
      if (j >= 0) choose(j);
    };
  }
  function choose(j) {
    i = j;
    labEl('node20').value = j + 1;
    draw();
    geometry.hidden = change.hidden = pieces[i].localName !== 'path';
    geometry.value = pieces[i].getAttribute('d') || '';
    const el = pieces[i],
      m = moves[i],
      shown = pic.querySelectorAll(sel)[i],
      css = getComputedStyle(shown);
    for (const k of ['fill', 'stroke']) {
      const input = labEl(k + '20');
      input.value = colour(css[k]);
      input.oninput = () => {
        el.setAttribute(k, input.value);
        draw();
      };
    }
    const w = labEl('width20');
    w.value = parseFloat(css.strokeWidth);
    w.oninput = () => {
      el.setAttribute('stroke-width', Number(w.value));
      draw();
    };
    const r = shown.getBBox(),
      cx = r.x + r.width / 2,
      cy = r.y + r.height / 2;
    for (const k of ['vx', 'vy', 'vs', 'vr']) {
      const input = labEl(k + '20');
      input.value = m[k];
      input.oninput = () => {
        m[k] = Number(input.value);
        el.setAttribute(
          'transform',
          `${m.pre} translate(${cx + m.vx} ${cy + m.vy}) rotate(${m.vr}) scale(${m.vs / 100}) translate(${-cx} ${-cy})`
        );
        draw();
      };
    }
  }
  pic.classList.add('vector-preview');
  for (const [colour, nodes] of styles) {
    const input = document.createElement('input');
    input.type = 'color';
    input.value = colour;
    input.title = 'Replace ' + colour;
    input.oninput = () => {
      for (const [n, k] of nodes) n.setAttribute(k, input.value);
      choose(i);
    };
    labEl('inks20').append(input);
  }
  labEl('node20').onchange = (e) =>
    choose(Math.max(0, Math.min(pieces.length - 1, (parseInt(e.target.value) || 1) - 1)));
  labEl('hide20').onclick = () => {
    const el = pieces[i];
    el.getAttribute('display') === 'none'
      ? el.removeAttribute('display')
      : el.setAttribute('display', 'none');
    draw();
  };
  labEl('reset20').onclick = () => renderVectorPanel(area, s);
  labEl('download20').onclick = () => serializeSvgNode(xml(), pressName(s, ui.activeIdx) + '_vector');
  labEl('apply20').onclick = () => applyCustomArt(s, xml());
  choose(0);
}
// Directed grid edges form loops around the alpha silhouette. Ignore interior holes.
function traceAlphaOutline(data, n, padding) {
  const mask = new Uint8Array(n * n),
    edges = new Map();
  for (let i = 0; i < n * n; i++)
    if (data[i * 4 + 3] >= 65) {
      const x = i % n,
        y = Math.floor(i / n);
      for (let j = -padding; j <= padding; j++) {
        const span = Math.floor(Math.sqrt(padding * padding - j * j));
        mask.fill(1, (y + j) * n + x - span, (y + j) * n + x + span + 1);
      }
    }
  const add = (i, j) => {
    if (!edges.has(i)) edges.set(i, []);
    edges.get(i).push(j);
  };
  for (let i = n; i < mask.length - n; i++)
    if (mask[i]) {
      if (!mask[i - n]) add(i, i + 1);
      if (!mask[i + 1]) add(i + 1, i + n + 1);
      if (!mask[i + n]) add(i + 1 + n, i + n);
      if (!mask[i - 1]) add(i + n, i);
    }
  const loops = [];
  while (edges.size) {
    const start = edges.keys().next().value,
      pts = [];
    let i = start,
      area = 0;
    do {
      const list = edges.get(i);
      if (!list) break;
      const j = list.pop();
      if (!list.length) edges.delete(i);
      pts.push([i % n, Math.floor(i / n)]);
      area += (i % n) * Math.floor(j / n) - (j % n) * Math.floor(i / n);
      i = j;
    } while (i !== start);
    if (area > 40) loops.push(pts);
  }
  if (!loops.length) throw Error('No opaque silhouette found.');
  return loops
    .map((a) => {
      const points = a.filter((_, i) => i % 4 === 0);
      const mid = (i) =>
        points[i].map((v, j) => (((v + points[(i + 1) % points.length][j]) * 500) / n).toFixed(2)).join(' ');
      return (
        'M' +
        mid(points.length - 1) +
        points
          .map(
            ([x, y], i) =>
              'Q' + ((x * 1000) / n).toFixed(2) + ' ' + ((y * 1000) / n).toFixed(2) + ' ' + mid(i)
          )
          .join('') +
        'Z'
      );
    })
    .join(' ');
}
function renderCutPanel(area, s) {
  const pic = makeLabBlock(
    area,
    'Contour cut',
    '<p>Standalone head sticker. Trace the transparent edge or load a separate flat SVG silhouette. Each disconnected island gets its own cut. Inspect small details before printing.</p><label>Cut margin in mm <input id="pad20" type="number" min="0" max="4" value="1" step=".25"></label><p>Optional cut silhouette</p><input type="file" id="shape20" accept=".svg"><button id="buildCut20">Preview cut</button><button id="cut20" class="primary" disabled>CutContour SVG</button><button id="line20" disabled>Cut only</button>'
  );
  let svg = '',
    line = '';
  async function trace() {
    const source = getStickerArtUrl(s);
    if (!source) throw Error('Add head artwork first.');
    const n = 512,
      mm = getStickerMm(),
      pad = Math.round((n * Math.min(4, Math.max(0, Number(labEl('pad20').value)))) / mm);
    const file = labEl('shape20').files[0],
      im = await loadImageElement(file ? pressVector(svgToDataUrl(await file.text())).data : source);
    const ctx = createCanvas(n).getContext('2d'),
      scale = (n - 2 * pad - 10) / Math.max(im.width, im.height);
    ctx.drawImage(
      im,
      (n - im.width * scale) / 2,
      (n - im.height * scale) / 2,
      im.width * scale,
      im.height * scale
    );
    const d = traceAlphaOutline(ctx.getImageData(0, 0, n, n).data, n, pad),
      side = (1000 * (n - 2 * pad - 10)) / n;
    const body = isPressSvg(source)
      ? pressVector(source).place(side)
      : `<image href="${escXml(source)}" width="${side}" height="${side}" x="${-side / 2}" y="${-side / 2}"/>`;
    const path = `<path id="CutContour" d="${d}" fill="none" stroke="#EC008C" stroke-width="1.5"/>`;
    const wrap = (g) =>
      parseSvgString(g + path).replace('width="1000" height="1000"', `width="${mm}mm" height="${mm}mm"`);
    line = wrap('');
    svg = wrap(`<g transform="translate(500 500)">${body}</g>`);
    pic.innerHTML = svg;
    labEl('message20').textContent = d.split('Z').length - 1 + ' contours · ' + mm + ' mm';
    labEl('cut20').disabled = labEl('line20').disabled = false;
  }
  function refresh() {
    labEl('cut20').disabled = labEl('line20').disabled = true;
    trace().catch(showLabError);
  }
  labEl('pad20').onchange = labEl('shape20').onchange = labEl('buildCut20').onclick = refresh;
  labEl('cut20').onclick = () => serializeSvgNode(svg, pressName(s, ui.activeIdx) + '_die');
  labEl('line20').onclick = () => serializeSvgNode(line, pressName(s, ui.activeIdx) + '_cut');
  refresh();
}

function serial20(n, total, prefix) {
  const pad = Math.max(3, String(total).length);
  return (prefix ? prefix + ' ' : '') + String(n).padStart(pad, '0') + '/' + String(total).padStart(pad, '0');
}
function makeNumberedSticker(s, tag) {
  return { ...s, showPlate: true, plateText: tag };
}
async function renderStickerCanvas(s, size = 800, proof = false) {
  const t = s;
  const raw = renderStickerSVG(t, 'out' + ++pressSequence + '-', {
    includeBackdrop: proof || !ui.exportTransparent,
    includeArt: proof || ui.exportArt,
    widthAttr: size,
    heightAttr: size,
  });
  return svgStringToCanvas(await injectEmbeddedFontsIntoSvg(raw, getStickerFontSpecs(t)), size, size);
}
function drawReleaseLabel(ctx, text, x, y, w, size, col = '#211920', font = 'Georgia', align = 'center') {
  ctx.save();
  ctx.fillStyle = col;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.font = 'bold ' + size + 'px ' + font;
  ctx.fillText(text, x, y, w);
  ctx.restore();
}
function drawCanvasQr(ctx, link, x, y, w) {
  const q = qrcode(0, 'M');
  q.addData(link);
  q.make();
  const count = q.getModuleCount(),
    u = w / (count + 8);
  ctx.fillStyle = 'white';
  ctx.fillRect(x, y, w, w);
  ctx.fillStyle = 'black';
  for (let r = 0; r < count; r++)
    for (let c = 0; c < count; c++)
      if (q.isDark(r, c)) ctx.fillRect(x + (c + 4) * u, y + (r + 4) * u, u + 0.07, u + 0.07);
}
const RELEASE_PRODUCTS = {
  Certificate: [148, 105],
  'Numbered card back': [63, 88],
  'Numbered seal': [0, 0],
  'Collector checklist': [210, 297],
  'Toy catalogue': [210, 297],
  'Toy passport': [126, 88],
  'Hang tag': [50, 85],
  'Thank-you card': [90, 55],
  'Business card': [90, 55],
  'Capsule insert': [110, 65],
  'Lottery ticket': [140, 55],
  'Instruction leaflet': [180, 90],
  'Blind box': [0, 0],
  'Authenticity seal': [38, 38],
};
async function renderReleasePaper(kind, s, opts) {
  const { tag, link, note, page, secret, box } = opts;
  const [w, h, depth] = box;
  const dims =
    kind === 'Blind box'
      ? [2 * (w + depth) + 12, h + 2 * (depth + 12)]
      : kind === 'Numbered seal'
        ? [getStickerMm(), getStickerMm()]
        : RELEASE_PRODUCTS[kind];
  const [W, H] = dims;
  if (kind === 'Numbered card back') {
    const previous = card;
    let raw;
    try {
      card = {
        ...previous,
        footerText: (previous.footerText || '').replace(/\s*[·•-]?\s*EDITION OF\s*_+\s*$/i, ''),
        showEditionBox: true,
        serial20: tag,
        showQr: !!link,
        qrUrl: link,
        qrCaption: link ? 'Edition ' + tag : '',
        qrCenterIcon: 'none',
      };
      raw = renderCardBackSVG('serial-', {
        includeBleed: false,
        includeGuides: false,
        widthAttr: 1488,
        heightAttr: 2079,
      });
    } finally {
      card = previous;
    }
    const svg = await injectEmbeddedFontsIntoSvg(raw, getCardFontSpecs());
    return { c: await svgStringToCanvas(svg, 1488, 2079), dims };
  }
  if (kind === 'Numbered seal')
    return {
      c: await renderStickerCanvas(makeNumberedSticker(s, tag), Number(labEl('selStickerRes').value) || 1024),
      dims,
    };
  const scale = Math.min(300 / 25.4, 4300 / Math.max(W, H)),
    c = createCanvas(Math.round(W * scale), Math.round(H * scale)),
    g = c.getContext('2d');
  g.scale(c.width / W, c.height / H);
  const dark = '#211b20',
    red = '#8f251e',
    cream = '#faf1dc',
    gold = '#ba914d';
  const text = (v, x, y, width, size, ink = dark, font = 'Georgia') =>
    drawReleaseLabel(g, v, x, y, width, size, ink, font);
  function rect(x, y, w, h, fill) {
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
  }
  function line(x, y, x2, y2, fold = false) {
    g.save();
    g.strokeStyle = fold ? '#3279ad' : '#bf245e';
    g.lineWidth = 0.2;
    g.setLineDash(fold ? [2, 1] : []);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x2, y2);
    g.stroke();
    g.restore();
  }
  function panel(x, y, w, h) {
    rect(x, y, w, h, cream);
    g.strokeStyle = gold;
    g.lineWidth = 0.5;
    g.strokeRect(x + 2, y + 2, w - 4, h - 4);
    rect(x + 3, y + 3, w - 6, Math.min(h * 0.18, 12), dark);
  }
  const brand = card.brandLeft || 'HAKU PRESS',
    name = s.titleText || 'SEAL';
  const seal = await renderStickerCanvas(s, 800, true);
  const stamp = (x, y, k) => g.drawImage(seal, x, y, k, k);
  if (kind === 'Collector checklist' || kind === 'Toy catalogue') {
    panel(0, 0, W, H);
    text(brand, 105, 9, 182, 6, cream);
    text(kind.toUpperCase(), 105, 26, 185, 10, red);
    const list = kind === 'Collector checklist',
      cols = list ? 4 : 2,
      rows = list ? 5 : 3,
      cap = cols * rows,
      tw = 192 / cols,
      th = 244 / rows;
    const slice = stickers.slice(page * cap, (page + 1) * cap);
    for (const [i, st] of slice.entries()) {
      const x = 9 + (i % cols) * tw,
        y = 36 + Math.floor(i / cols) * th,
        k = list ? 31 : 56,
        hide = secret && ['Secret', 'One of one'].includes(st.rarity);
      const art = await renderStickerCanvas(st, 640, true);
      if (hide) {
        rect(x + (tw - k) / 2, y, k, k, dark);
        text('?', x + tw / 2, y + k / 2, k, 16, cream);
      } else g.drawImage(art, x + (tw - k) / 2, y, k, k);
      if (list) {
        g.strokeStyle = dark;
        g.strokeRect(x + 1, y + k + 3, 4, 4);
      }
      text(
        (st.badgeNum || i + 1) + '  ' + (hide ? '???' : st.titleText),
        x + tw / 2 + 2,
        y + k + 5,
        tw - 12,
        list ? 3.6 : 5,
        red
      );
      text(
        [hide ? '' : st.colourway, hide ? '' : getFactionLabel(st), getRarityLabel(st)]
          .filter(Boolean)
          .join(' / '),
        x + tw / 2,
        y + k + 11,
        tw - 4,
        3.1
      );
      if (!list) text(hide ? '' : st.plateText, x + tw / 2, y + k + 17, tw - 5, 3);
    }
    text(
      (note || brand) + '   •   ' + (page + 1) + ' / ' + Math.ceil(stickers.length / cap),
      105,
      287,
      180,
      4
    );
  } else if (kind === 'Blind box') {
    const y = depth + 12;
    let x = 0;
    [w, depth, w, depth].forEach((pw, i) => {
      panel(x, y, pw, h);
      text(i % 2 ? brand : name, x + pw / 2, y + 3 + Math.min(h * 0.18, 12) / 2, pw - 9, 4, cream);
      const size = Math.min(pw - 10, h - 32);
      if (i === 0) stamp(x + 5 + (pw - 10 - size) / 2, y + (h - size) / 2, size);
      if (i === 2) {
        if (link) drawCanvasQr(g, link, x + pw / 2 - 10, y + h / 2 - 10, 20);
        text(note, x + pw / 2, y + h - 21, pw - 6, 3);
      }
      if (i % 2) text(i === 1 ? 'SOFUBI' : s.colourway || name, x + pw / 2, y + h / 2, pw - 5, 4, red);
      text(tag, x + pw / 2, y + h - 9, pw - 8, 3.5);
      if (i) line(x, y, x, y + h, true);
      for (const sign of [-1, 1]) {
        const b = sign < 0 ? y : y + h,
          main = (i === 0 && sign < 0) || (i === 2 && sign > 0);
        const ext = main ? depth : i % 2 ? Math.min(w / 2 - 1, depth) : 0;
        line(x, b, x + pw, b, !!ext);
        if (ext) {
          const end = b + sign * ext;
          line(x, b, x + 1, end);
          line(x + pw, b, x + pw - 1, end);
          line(x + 1, end, x + pw - 1, end, main);
          if (main) {
            line(x + 1, end, x + 4, end + sign * 12);
            line(x + 4, end + sign * 12, x + pw - 4, end + sign * 12);
            line(x + pw - 4, end + sign * 12, x + pw - 1, end);
          }
        }
      }
      x += pw;
    });
    line(0, y, 0, y + h);
    line(x, y, x, y + h, true);
    line(x, y, x + 12, y + 5);
    line(x + 12, y + 5, x + 12, y + h - 5);
    line(x + 12, y + h - 5, x, y + h);
  } else if (kind === 'Authenticity seal') {
    g.fillStyle = dark;
    g.beginPath();
    g.arc(19, 19, 18.9, 0, 7);
    g.fill();
    stamp(9, 6, 20);
    text(brand, 19, 28, 28, 2.4, cream);
    text(tag, 19, 31.5, 20, 2.4, '#ffe17d');
  } else if (kind === 'Hang tag') {
    panel(0, 0, W, H);
    g.fillStyle = 'white';
    g.beginPath();
    g.arc(25, 8, 2.5, 0, 7);
    g.fill();
    text(brand, 25, 20, 42, 4);
    stamp(6, 25, 38);
    text(name, 25, 68, 40, 4, red);
    text(tag, 25, 76, 41, 3);
  } else if (kind === 'Toy passport' || kind === 'Instruction leaflet') {
    const cols = kind === 'Toy passport' ? 2 : 3,
      pw = W / cols;
    for (let i = 0; i < cols; i++) {
      panel(i * pw, 0, pw, H);
      if (i) line(i * pw, 0, i * pw, H, true);
      text(
        [brand, kind === 'Toy passport' ? 'TOY PASSPORT' : 'CARE', 'CONTACT'][i],
        pw * (i + 0.5),
        9,
        pw - 9,
        4,
        cream
      );
    }
    stamp(8, 21, pw - 16);
    text(name, pw / 2, H - 14, pw - 8, 4, red);
    text(tag, pw / 2, H - 8, pw - 6, 3);
    const copy =
      kind === 'Toy passport'
        ? [
            'Sculpt  /  ' + name,
            'Paint  /  ' + (s.colourway || '________'),
            'Maker  /  ' + brand,
            'Edition  /  ' + tag,
            'Date  /  __________',
            note,
          ]
        : [note || 'Care instructions'].flatMap((str) => str.match(/.{1,25}/gu) || []);
    copy.slice(0, 7).forEach((str, i) => text(str, pw * 1.5, 24 + i * 8, pw - 10, 3.2));
    if (cols === 3) {
      if (link) drawCanvasQr(g, link, pw * 2 + 12, 28, 36);
      text(brand, pw * 2.5, 73, pw - 10, 4);
    }
  } else {
    panel(0, 0, W, H);
    const cert = kind === 'Certificate',
      ticket = kind === 'Lottery ticket',
      k = cert ? 55 : H * 0.54;
    text(brand, W / 2, 3 + Math.min(H * 0.18, 12) / 2, W - 12, cert ? 6 : 4, cream);
    stamp(6, cert ? 27 : 17, k);
    const x = (W + 6 + k) / 2,
      room = W - k - 14;
    const heading = {
      Certificate: 'CERTIFICATE OF AUTHENTICITY',
      'Thank-you card': 'THANK YOU',
      'Capsule insert': 'CAPSULE SERIES',
      'Business card': brand,
      'Lottery ticket': 'LOTTERY TICKET',
    }[kind];
    text(heading, x, cert ? 27 : 19, room, cert ? 5 : 3.5, red);
    text(name, x, cert ? 39 : 26, room, cert ? 7 : 4);
    text(kind === 'Business card' ? note : tag, x, cert ? 49 : 33, room, cert ? 5 : 3.5);
    if (cert) {
      text(note, x, 58, room, 3.4);
      text('________________________', x, 73, room, 4);
      text('Artist signature', x, 79, room, 3);
      text(s.colourway || brand, 34, 91, 54, 4, red);
      if (link) drawCanvasQr(g, link, W - 24, H - 23, 18);
    } else {
      text(kind === 'Business card' ? link : note, x, H - 11, room, 3.1);
      if (ticket) {
        line(W - 28, 15, W - 28, H, true);
        text(tag, W - 15, 38, 21, 2.7, red);
      }
    }
  }
  return { c, dims };
}
function renderReleasePanel(area, s) {
  const pic = makeLabBlock(
    area,
    'Release desk',
    `<label>Product ${makeLabSelect('product20', Object.keys(RELEASE_PRODUCTS))}</label><div id="serials20"><div class="lab-row"><label>First <input id="first20" type="number" value="1" min="1"></label><label>Last <input id="last20" type="number" value="1" min="1"></label><label>Edition <input id="total20" type="number" value="${Number(s.printQty) || 50}" min="1"></label></div><label>Prefix <input id="prefix20" maxlength="12" placeholder="AP"></label></div>
 <label>Message <textarea id="note20" maxlength="160" placeholder="Artist, release or care details"></textarea></label>
 <label>QR link <input type="url" id="url20" placeholder="https://example.org/{n}"></label>
 <div id="box20" hidden>Inside dimensions in mm<div class="lab-row">${['Width', 'Height', 'Depth'].map((k, i) => `<label>${k} <input type="number" id="box${i}" min="45" max="240" value="${[90, 110, 90][i]}"></label>`).join('')}</div>Pink cut lines · blue folds. Prototype at 100% before production.</div>
 <label id="secrets20"><input type="checkbox" checked id="secret20"> Hide secrets</label><p id="paperSize20"></p>
 <button id="refresh20">Preview</button><button id="pagePNG20">PNG</button><button id="pdf20" class="primary">PDF</button><button id="zip20">Serial ZIP</button>`
  );
  pic.classList.add('renderReleasePaper');
  const kind = labEl('product20'),
    size = labEl('paperSize20'),
    status = labEl('message20'),
    btns = area.querySelectorAll('button');
  function sync() {
    const k = kind.value,
      list = ['Collector checklist', 'Toy catalogue'].includes(k);
    labEl('secrets20').hidden = !list;
    labEl('serials20').hidden = list;
    labEl('box20').hidden = k !== 'Blind box';
    labEl('zip20').hidden = !k.startsWith('Numbered');
    labEl('url20').parentElement.hidden = ![
      'Numbered card back',
      'Certificate',
      'Blind box',
      'Instruction leaflet',
      'Business card',
    ].includes(k);
  }
  async function run(mode) {
    const k = kind.value,
      first = +labEl('first20').value,
      last = +labEl('last20').value,
      total = +labEl('total20').value;
    const cap = k === 'Collector checklist' ? 20 : k === 'Toy catalogue' ? 6 : 0;
    const count = cap ? Math.ceil(stickers.length / cap) : last - first + 1;
    if (!cap && (![first, last, total].every(Number.isSafeInteger) || first < 1 || count < 1 || last > total))
      throw Error('Check the first, last and edition numbers.');
    const note = labEl('note20').value,
      link = labEl('url20').parentElement.hidden ? '' : labEl('url20').value.trim(),
      secret = labEl('secret20').checked,
      prefix = labEl('prefix20').value.trim();
    const box = [0, 1, 2].map((i) => Math.max(45, Math.min(240, Number(labEl('box' + i).value))));
    if (link && !/^https?:\/\/\S+$/i.test(link)) throw Error('Use a full web address.');
    const filename = pressName(s, ui.activeIdx) + '_' + k.replaceAll(' ', '_');
    if (mode === 'pdf') await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
    if (mode === 'zip') await ensureLib('JSZip', 'vendor/jszip.min.js');
    const pdf = mode === 'pdf' ? await PDFLib.PDFDocument.create() : null,
      zip = mode === 'zip' ? new JSZip() : null;
    const pages = pdf || zip ? count : 1;
    for (let i = 0; i < pages; i++) {
      if (!pic.isConnected) return;
      const tag = serial20(first + i, total, prefix);
      status.textContent = i + 1 + ' / ' + pages;
      const { c, dims } = await renderReleasePaper(k, s, {
        tag,
        link: link.replaceAll('{n}', String(first + i)),
        note,
        page: i,
        secret,
        box,
      });
      if (!i) {
        pic.replaceChildren(c);
        size.textContent =
          dims.join(' × ') + ' mm · ' + count + ' pages · ' + c.width + ' × ' + c.height + ' px';
      }
      if (mode === 'png') downloadCanvasPng(c, filename);
      if (pdf || zip) {
        const blob = await new Promise((r) => c.toBlob(r));
        if (!blob) throw Error('Image conversion failed.');
        if (zip) zip.file(filename + '_' + String(first + i).padStart(4, '0') + '.png', blob);
        if (pdf) {
          const [width, height] = dims.map((mm) => (mm * 72) / 25.4);
          const img = await pdf.embedPng(await blob.arrayBuffer());
          pdf.addPage([width, height]).drawImage(img, { x: 0, y: 0, width, height });
        }
      }
    }
    if (pdf) downloadBlob(new Blob([await pdf.save()], { type: 'application/pdf' }), filename + '.pdf');
    if (zip) downloadBlob(await zip.generateAsync({ type: 'blob' }), filename + '.zip');
    status.textContent = cap
      ? 'Preview shows the first page. PDF includes all pages.'
      : k === 'Numbered seal'
        ? 'Serial appears on the bottom nameplate. Preview and PNG show the first number.'
        : 'Preview and PNG show the first page. PDF includes the selected run.';
  }
  function go(mode) {
    btns.forEach((b) => (b.disabled = true));
    kind.disabled = true;
    run(mode)
      .catch(showLabError)
      .finally(() => {
        btns.forEach((b) => (b.disabled = false));
        kind.disabled = false;
      });
  }
  kind.onchange = () => {
    sync();
    go('view');
  };
  for (const [id, mode] of Object.entries({
    refresh20: 'view',
    pagePNG20: 'png',
    pdf20: 'pdf',
    zip20: 'zip',
  }))
    labEl(id).onclick = () => go(mode);
  sync();
  go('view');
}

function installLabShell(open, dlg) {
  const add = (id, map) => {
    const el = labEl(id);
    for (const [k, label] of Object.entries(map))
      if (!Array.from(el.options).some((o) => o.value === k)) el.add(new Option(label, k));
  };
  syncAllPatternMenus();
  add('sDieCutShape', CUSTOM_CUT_SHAPES);
  const sidebar = labEl('studioSidebar'),
    mode = labEl('selWorkspace');
  labEl('compactToolsBar')?.remove();
  const box = document.createElement('section');
  box.id = 'compactToolsBar';
  sidebar.append(box);
  const pref = readStudioPref('workspace', 'Create');
  mode.value = ['Create', 'Studio', 'Production'].includes(pref) ? pref : 'Create';
  labEl('btnLabSearch').onclick = () => open('Search');
  const tabs = labEl('workspaceTabs').querySelectorAll('button');
  let lastDeskWorkspace = mode.value;
  window._syncWorkspaceForLabOpen = () => {
    if (['Create', 'Studio', 'Production'].includes(mode.value)) {
      lastDeskWorkspace = mode.value;
    }
    for (const button of tabs)
      button.setAttribute('aria-pressed', String(button.dataset.workspace === 'Lab'));
  };
  window._syncWorkspaceAfterLabClose = () => {
    for (const button of tabs)
      button.setAttribute('aria-pressed', String(button.dataset.workspace === mode.value));
    requestAnimationFrame(() => {
      if (ui.autoFit) applyFitZoom();
    });
  };
  for (const button of tabs)
    button.onclick = () => {
      if (button.dataset.workspace === 'Lab') {
        if (dlg.open) {
          dlg.close();
        } else {
          const activePanel = dlg.querySelector('nav button[aria-pressed="true"]')?.dataset.panel;
          open(activePanel || 'Collections');
        }
        return;
      }
      if (dlg.open) dlg.close();
      if (mode.value !== button.dataset.workspace) {
        mode.value = button.dataset.workspace;
        lastDeskWorkspace = mode.value;
        update();
      }
      if (ui.sidebarCollapsed) labEl('btnToggleSidebar').click();
    };
  function update() {
    if (['Create', 'Studio', 'Production'].includes(mode.value)) {
      lastDeskWorkspace = mode.value;
    }
    for (const button of tabs)
      button.setAttribute(
        'aria-pressed',
        String(dlg.open ? button.dataset.workspace === 'Lab' : button.dataset.workspace === mode.value)
      );
    box.teardownCreateSteps?.();
    box.replaceChildren();
    sidebar.classList.toggle('compactToolsBar', mode.value !== 'Studio');
    document.body.dataset.workspace = mode.value;
    writeStudioPref('workspace', mode.value);
    requestAnimationFrame(() => {
      if (ui.autoFit) applyFitZoom();
    });
    if (mode.value === 'Studio') return;
    if (mode.value === 'Create') {
      mountCreateSidebar(box, open);
      return;
    }
    box.innerHTML = '';
    const head = document.createElement('h3');
    head.textContent = 'Production';
    box.append(head);

    const spec = document.createElement('div');
    spec.id = 'prodSpecSummary';
    spec.className = 'prod-spec-card';
    const fillProdSpec = () => {
      const el = document.getElementById('prodSpecSummary');
      if (!el) return;
      const stMm = typeof getStickerMm === 'function' ? getStickerMm() : 48;
      const choke = typeof ui.chokeMm === 'number' ? ui.chokeMm.toFixed(2) : '0.20';
      const shop = ui.printShopPreset && ui.printShopPreset !== 'custom' ? ui.printShopPreset : 'Standard';
      el.innerHTML = `
        <div class="prod-spec-row"><span>${escXml(tUi('Plates'))}</span><strong>${stickers.length} × ${stMm}mm</strong></div>
        <div class="prod-spec-row"><span>${escXml(tUi('Bleed / Choke'))}</span><strong>${ui.stickerBleed ? '2mm' : 'Trim'} · ${choke}mm</strong></div>
        <div class="prod-spec-row"><span>${escXml(tUi('Profile'))}</span><strong>${escXml(shop)}</strong></div>
      `;
      if (typeof window._refreshProdCostEstimator === 'function') window._refreshProdCostEstimator();
    };
    window._refreshProdSpecSummary = fillProdSpec;
    box.append(spec);
    fillProdSpec();

    // Quick Prepress Layer Inspection toggles (v40.60)
    const layerBar = document.createElement('div');
    layerBar.id = 'prodLayerInspectBar';
    layerBar.className = 'prod-layer-bar';
    const mkLayerToggle = (id, label, getVal, setVal) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.id = id;
      b.className = 'prod-layer-pill';
      const sync = () => b.setAttribute('aria-pressed', String(!!getVal()));
      b.textContent = label;
      b.onclick = () => {
        setVal(!getVal());
        sync();
        syncAllControls();
        renderStage();
      };
      sync();
      return b;
    };
    layerBar.append(
      mkLayerToggle('btnProdLayerWhite', 'White Mask', () => ui.previewWhiteMask, (v) => { ui.previewWhiteMask = v; }),
      mkLayerToggle('btnProdLayerCut', 'CutContour', () => ui.cutContour, (v) => { ui.cutContour = v; }),
      mkLayerToggle('btnProdLayerCrops', 'Crop Marks', () => ui.cropMarks, (v) => { ui.cropMarks = v; })
    );
    box.append(layerBar);

    // Quick Paper Usage & Print Cost Estimator with live currency & plate reactivity (v40.65)
    const costDet = document.createElement('details');
    costDet.id = 'prodCostEstimator';
    costDet.className = 'prod-cost-card';
    costDet.innerHTML = `<summary>Sheet &amp; Cost Estimator</summary>
      <div class="prod-cost-grid prod-cost-grid-3">
        <label>Qty / plate <input id="inpCostQty" type="number" min="1" max="5000" value="50"></label>
        <label>Sheet cost <input id="inpCostSheet" type="number" min="0.1" max="50000" step="0.25" value="4.50"></label>
        <label>Currency <select id="selCostCurrency"><option value="AUD">AUD $</option><option value="USD">USD $</option><option value="JPY">JPY ¥</option><option value="EUR">EUR €</option></select></label>
      </div>
      <output id="outProdCost" aria-live="polite"></output>`;
    const curSel = costDet.querySelector('#selCostCurrency');
    const savedCur = typeof readStudioPref === 'function' ? readStudioPref('costCurrency', 'AUD') : 'AUD';
    if (curSel && ['AUD', 'USD', 'JPY', 'EUR'].includes(savedCur)) curSel.value = savedCur;
    const fmtMoney = (amt, cur) => {
      const sym = cur === 'JPY' ? '¥' : cur === 'EUR' ? '€' : cur === 'AUD' ? 'A$' : '$';
      return cur === 'JPY' ? `${sym}${Math.round(amt).toLocaleString()}` : `${sym}${amt.toFixed(2)}`;
    };
    const updateCostEst = () => {
      const qty = Math.max(1, parseInt(costDet.querySelector('#inpCostQty').value, 10) || 50);
      const sheetCost = Math.max(0, parseFloat(costDet.querySelector('#inpCostSheet').value) || 0);
      const cur = (curSel && curSel.value) || 'AUD';
      const stMm = typeof getStickerMm === 'function' ? getStickerMm() : 48;
      const perA4 = stMm >= 60 ? 12 : stMm >= 52 ? 15 : 20;
      const totalStickers = qty * stickers.length;
      const sheets = Math.ceil(totalStickers / perA4);
      const totalCost = sheets * sheetCost;
      const perUnit = totalCost / Math.max(1, totalStickers);
      costDet.querySelector('#outProdCost').textContent =
        `${totalStickers} seals (${stickers.length} plates × ${qty}) → ${sheets} A4 sheets (${perA4}/sheet) · Est. ${fmtMoney(totalCost, cur)} (${fmtMoney(perUnit, cur)}/ea)`;
    };
    costDet.querySelector('#inpCostQty').oninput = updateCostEst;
    costDet.querySelector('#inpCostSheet').oninput = updateCostEst;
    if (curSel) {
      curSel.onchange = () => {
        if (typeof writeStudioPref === 'function') writeStudioPref('costCurrency', curSel.value);
        updateCostEst();
      };
    }
    window._refreshProdCostEstimator = updateCostEst;
    updateCostEst();
    box.append(costDet);

    const addGroup = (title, items) => {
      const grp = document.createElement('div');
      grp.className = 'prod-group';
      const lbl = document.createElement('span');
      lbl.className = 'prod-group-lbl';
      lbl.textContent = title;
      const grid = document.createElement('div');
      grid.className = 'prod-group-grid';
      for (const el of items) grid.append(el);
      grp.append(lbl, grid);
      box.append(grp);
    };

    const btnRelease = makeLabButton('Release ZIP', () => labEl('btnExpReleaseKit2').click());
    const btnSocialKit = Object.assign(makeLabButton('Social Launch Kit', () => exportSocialLaunchKitZip()), { id: 'btnProdSocialKit' });
    btnRelease.classList.add('prod-primary-btn');

    addGroup('Launch & Sharing', [btnSocialKit, Object.assign(makeLabButton('Copy Style Link', () => labEl('btnCopyStyleLink')?.click()), { id: 'btnProdStyleLink' })]);
    addGroup('Pre-Flight & Proofing', [
      makeLabButton('Preflight', () => labEl('btnPreflightCheck2').click()),
      makeLabButton('Print check', () => open('Print check')),
      makeLabButton('ICC proof', () => open('ICC proof')),
      Object.assign(makeLabButton('Calibrate 1:1', () => window.openCalibrateModal?.()), { id: 'btnOpenCalibrate11' }),
      makeLabButton('History', () => open('History')),
    ]);
    addGroup('Cut & Print Files', [
      makeLabButton('Print run', () => open('Print run')),
      makeLabButton('Cuts', () => open('Cuts')),
      makeLabButton('Releases', () => open('Releases')),
      btnRelease,
    ]);
    addGroup(
      'Export Shortcuts',
      [
        ['Sticker exports', '[data-stab="export"]'],
        ['Card exports', '[data-ctab="cexport"]'],
      ].map(([name, id]) =>
        makeLabButton(name, () => {
          mode.value = 'Studio';
          update();
          labEl(name.startsWith('Sticker') ? 'btnSideSticker' : 'btnSideCard').click();
          document.querySelector(id).click();
        })
      )
    );
  }
  mode.onchange = update;
  update();
  document.querySelector('#sDieCutShape').after(makeLabButton('Contour cut', () => open('Cuts')));
  observeLabLocale(dlg);
}
let motionTiltHandler = null;
async function toggleMotionTilt() {
  if (motionTiltHandler) {
    window.removeEventListener('deviceorientation', motionTiltHandler);
    motionTiltHandler = null;
    document.querySelectorAll('.toggleMotionTilt').forEach((el) => {
      el.classList.remove('toggleMotionTilt');
      el.style.removeProperty('--holo-px');
      el.style.removeProperty('--holo-py');
    });
    labEl('labChoice').textContent = 'Motion off';
    return;
  }
  try {
    if (!window.isSecureContext || !window.DeviceOrientationEvent)
      throw Error('Use HTTPS on a phone with motion sensors.');
    if (
      DeviceOrientationEvent.requestPermission &&
      (await DeviceOrientationEvent.requestPermission()) !== 'granted'
    )
      throw Error('Motion access declined');
    let base;
    motionTiltHandler = (e) => {
      if (e.beta == null || e.gamma == null) return;
      base ??= e.beta;
      document.querySelectorAll('#previewMount [data-holo-interactive]').forEach((el) => {
        el.classList.add('toggleMotionTilt');
        for (const [k, n] of [
          ['x', e.gamma],
          ['y', e.beta - base],
        ])
          el.style.setProperty('--holo-p' + k, Math.min(1, Math.max(-1, n / 35)));
      });
    };
    window.addEventListener('deviceorientation', motionTiltHandler);
    labEl('labChoice').textContent =
      'Motion on · choose a stock and tilt your phone. Tap Motion tilt again to stop.';
  } catch (e) {
    labEl('labChoice').textContent = e.message;
  }
}
async function loadIccProfile(file) {
  if (!file) throw Error('Choose a CMYK printer profile first.');
  const data = new Uint8Array(await file.arrayBuffer());
  if (
    data.length < 128 ||
    String.fromCharCode(...data.slice(16, 20)) !== 'CMYK' ||
    String.fromCharCode(...data.slice(36, 40)) !== 'acsp'
  )
    throw Error('Choose a CMYK ICC or ICM output profile.');
  await ensureLib('loadColourEngine', 'js/colour-engine.js');
  const { engine: m, rgb, cmyk } = await window.loadColourEngine();
  const ptr = m._malloc(data.length);
  if (!ptr) throw Error('Not enough memory for this profile.');
  m.HEAPU8.set(data, ptr);
  const profile = m._cmsOpenProfileFromMem(ptr, data.length),
    srgb = m.cmsCreate_sRGBProfile();
  m._free(ptr);
  if (!profile) throw Error('Cannot read this ICC profile.');
  const forward = m.cmsCreateTransform(srgb, rgb, profile, cmyk, 1, 0),
    back = m.cmsCreateTransform(profile, cmyk, srgb, rgb, 1, 0);
  if (!forward || !back) throw Error('This profile needs both RGB to CMYK and reverse transforms.');
  return {
    convert(c, limit, overlay, output) {
      const g = c.getContext('2d'),
        pixels = g.getImageData(0, 0, c.width, c.height),
        a = pixels.data;
      let max = 0,
        over = 0,
        total = 0,
        shift = 0;
      for (let j = 0; j < a.length; j += 4 * 65536) {
        const n = Math.min(65536, (a.length - j) / 4),
          input = new Uint8Array(n * 3);
        for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) input[3 * i + k] = a[j + 4 * i + k];
        const out = m.cmsDoTransform(forward, input, n),
          proof = m.cmsDoTransform(back, out, n);
        for (let i = 0; i < n; i++) {
          const pos = j + i * 4;
          if (output) {
            const k = (pos / 4) * 5;
            output.set(out.subarray(i * 4, i * 4 + 4), k);
            output[k + 4] = a[pos + 3];
          }
          if (!a[pos + 3]) continue;
          const tac = ((out[4 * i] + out[4 * i + 1] + out[4 * i + 2] + out[4 * i + 3]) * 100) / 255;
          total++;
          max = Math.max(tac, max);
          if (tac > limit) over++;
          const delta = Math.max(...[0, 1, 2].map((k) => Math.abs(input[3 * i + k] - proof[3 * i + k])));
          if (delta > 30) shift++;
          for (let k = 0; k < 3; k++)
            a[pos + k] =
              overlay === 1 && tac > limit
                ? [255, 0, 160][k]
                : overlay === 2 && delta > 30
                  ? [0, 245, 255][k]
                  : proof[3 * i + k];
        }
      }
      g.putImageData(pixels, 0, 0);
      return {
        maxInkPercent: +max.toFixed(1),
        overLimitPixels: over,
        shiftedPixels: shift,
        printedPixels: total,
      };
    },
    close() {
      m.cmsDeleteTransform(forward);
      m.cmsDeleteTransform(back);
      m.cmsCloseProfile(profile);
      m.cmsCloseProfile(srgb);
    },
  };
}
function renderIccProofPanel(area, s) {
  const pic = makeLabBlock(
    area,
    'ICC proof',
    `<p>Load a printer CMYK profile for a local sRGB round trip using relative colorimetric intent. Proofs use the sticker export settings and exclude transparent pixels. The TIFF includes the printer profile and alpha. Other exports stay RGB.</p>
 <input type="file" accept=".icc,.icm" id="icc20"><label>Ink limit % <input type="number" id="limit20" min="1" max="400" value="300"></label>
 ${makeLabSelect('overlay20', ['Soft proof', 'Pink · over ink limit', 'Cyan · channel shift >30/255'])}
 <button id="cmyk21">CMYK TIFF</button><button id="check20">Proof plate</button><button id="series20">Check series</button><button disabled id="proofPNG20">Proof PNG</button><button disabled id="report20">Report JSON</button><pre id="iccReportText"></pre>`
  );
  pic.innerHTML = labPreview(s);
  const tif = labEl('cmyk21');
  tif.onclick = () => {
    tif.disabled = true;
    exportCmykTiffBlob(s)
      .catch(showLabError)
      .finally(() => (tif.disabled = false));
  };
  const report = labEl('iccReportText'),
    btn = labEl('proofPNG20'),
    download = labEl('report20');
  async function go(all) {
    const file = labEl('icc20').files[0],
      limit = Number(labEl('limit20').value),
      overlay = labEl('overlay20').selectedIndex;
    if (!limit || limit < 1 || limit > 400) throw Error('Use a limit between 1 and 400%.');
    report.textContent = 'Preparing proof…';
    labEl('message20').textContent = '';
    const cms = await loadIccProfile(file),
      rows = [];
    try {
      for (const st of all ? stickers : [s]) {
        if (!pic.isConnected) return;
        const size = Number(labEl('selStickerRes').value) || 1024;
        const c = await renderStickerCanvas(st, size),
          result = cms.convert(c, limit, overlay);
        const name = pressName(st, stickers.indexOf(st));
        rows.push({ name, size, ...result });
        if (st === s) {
          pic.replaceChildren(c);
          btn.disabled = false;
          btn.onclick = () => downloadCanvasPng(c, name + '_proof');
        }
        report.textContent = rows
          .map(
            (r) =>
              r.name +
              ' · ' +
              r.maxInkPercent +
              '% peak · ' +
              r.overLimitPixels +
              ' over · ' +
              r.shiftedPixels +
              ' shifted'
          )
          .join('\n');
      }
      download.disabled = false;
      download.onclick = () =>
        downloadBlob(
          new Blob([JSON.stringify({ profile: file.name, limit, rows }, null, 2)], {
            type: 'application/json',
          }),
          'ICC_report.json'
        );
    } finally {
      cms.close();
    }
  }
  for (const [id, all] of [
    ['check20', false],
    ['series20', true],
  ])
    labEl(id).onclick = () => {
      area.querySelectorAll('button').forEach((b) => (b.disabled = true));
      go(all)
        .catch((e) => {
          report.textContent = e.message;
        })
        .finally(() =>
          area.querySelectorAll('#check20,#series20,#cmyk21').forEach((b) => (b.disabled = false))
        );
    };
}

async function renderMockupPanel(area, s) {
  const pic = makeLabBlock(
    area,
    'Product mockups',
    `<label>Scene ${makeLabSelect('scene20', ['Bag and header', 'Figure and seal', 'Collector binder', 'Scatter', 'Stack', 'Display stand'])}</label><p>Choose a transparent toy photograph. Without a photo the bag shows your head artwork.</p><input type="file" id="photo20" accept="image/png,image/jpeg,image/webp"><label>Surface <input id="desk20" type="color" value="#96734f"></label>
 <label class="lab-row">Toy size ${makeLabRange('toy20', 35, 150, 100)}</label>
 <label class="lab-row">Toy height ${makeLabRange('toyY20', -220, 220, 0)}</label>
 <label class="lab-row">Light ${makeLabRange('light20', 0, 100, 57)}</label>
 <button id="savePhoto20" class="primary" disabled>PNG · 1800 × 1800</button>`
  );
  try {
    const canvas = createCanvas(1800),
      g = canvas.getContext('2d');
    pic.replaceChildren(canvas);
    const src = getStickerArtUrl(s),
      dims = getHeaderCardDims(),
      hh = (1100 * dims.h) / dims.w / 2;
    const header = await svgStringToCanvas(
      await makeHeaderCardSvg('mockH-', {
        viewMode: 'folded-front',
        includeGuides: false,
        widthAttr: 1100,
        heightAttr: Math.round(hh),
      }),
      1100,
      Math.round(hh)
    );
    const seals = await Promise.all(stickers.slice(0, 9).map((st) => renderStickerCanvas(st, 650, true)));
    const active = await renderStickerCanvas(s, 1000, true);
    let toy = src ? await loadImageElement(src) : active;
    if (!pic.isConnected) return;
    function draw() {
      const light = +labEl('light20').value / 100,
        scene = labEl('scene20').selectedIndex;
      function shine(x, y, w, h, amount) {
        const grad = g.createLinearGradient(x, y, x + w, y + h * 0.32);
        for (const [pos, a] of [
          [0, 0.2],
          [0.04, 0.7],
          [0.055, 0.08],
          [0.32, 0],
          [0.53, 0.06],
          [0.67, 0.62],
          [0.72, 0.28],
          [0.9, 0.03],
          [0.98, 0.58],
          [1, 0],
        ])
          grad.addColorStop(pos, 'rgba(255,255,255,' + a * amount + ')');
        g.fillStyle = grad;
        g.fillRect(x, y, w, h);
      }
      function place(im, x, y, w, h, r = 0, shadow = 20) {
        g.save();
        g.translate(x, y);
        g.rotate(r);
        g.shadowColor = 'rgba(20,9,3,.53)';
        g.shadowBlur = shadow * 1.8;
        g.shadowOffsetY = shadow;
        g.shadowOffsetX = shadow * 0.4;
        g.drawImage(im, -w / 2, -h / 2, w, h);
        g.restore();
      }
      function figure(x, y, w, h) {
        const k = (Math.min(w / toy.width, h / toy.height) * labEl('toy20').value) / 100;
        place(toy, x, y + Number(labEl('toyY20').value), k * toy.width, k * toy.height, 0, 32);
      }
      g.fillStyle = labEl('desk20').value;
      g.fillRect(0, 0, 1800, 1800);
      for (let j = -20; j < 1850; j += 3) {
        g.strokeStyle = 'rgba(41,21,12,' + (0.02 + 0.05 * (1 + Math.sin(j * 99))) + ')';
        g.lineWidth = 1 + Math.sin(j * 17);
        g.beginPath();
        g.moveTo(0, j);
        g.bezierCurveTo(640, j + 30 * Math.cos(j / 120), 1190, j - 47, 1800, j + 10 * Math.cos(j / 73));
        g.stroke();
      }
      const vignette = g.createRadialGradient(530, 400, 0, 900, 900, 1320);
      vignette.addColorStop(0, 'rgba(255,240,210,.23)');
      vignette.addColorStop(1, 'rgba(15,8,23,.48)');
      g.fillStyle = vignette;
      g.fillRect(0, 0, 1800, 1800);
      if (scene === 0) {
        g.save();
        g.translate(900, 900);
        g.rotate(-0.055);
        g.translate(-900, -900);
        const height = Math.min(610, hh),
          width = (height / hh) * 1100,
          x = (1800 - width) / 2,
          y = 128 + height;
        g.fillStyle = '#ffffff25';
        g.fillRect(x, y, width, 1660 - y);
        g.strokeStyle = '#ffffff85';
        g.lineWidth = 3;
        g.strokeRect(x, y, width, 1660 - y);
        g.save();
        g.beginPath();
        g.rect(x, y, width, 1660 - y);
        g.clip();
        figure(885, (y + 1660) / 2 - 40, width * 0.8, 1510 - y);
        place(active, x + width * 0.78, 1410, width * 0.36, width * 0.36, 0.15);
        shine(x, y, width, 1660 - y, light);
        for (let j = 0; j < 40; j++) {
          const left = j % 2 ? x : x + width,
            sign = j % 2 ? 1 : -1,
            top = y + ((j * 227) % (1640 - y));
          g.beginPath();
          g.moveTo(left, top);
          g.lineTo(left + sign * (15 + j * 3), top - 75);
          g.lineTo(left, top + 22);
          g.fillStyle = 'rgba(255,255,255,' + light * 0.13 + ')';
          g.fill();
        }
        g.restore();
        place(header, 900, 128 + height / 2, width, height, 0, 10);
        for (const xx of [x + 110, x + width - 170]) {
          g.fillStyle = '#333';
          g.fillRect(xx, y - 42, 60, 7);
          g.fillStyle = '#eee';
          g.fillRect(xx, y - 44, 60, 4);
        }
        g.restore();
      } else if (scene === 1) {
        figure(600, 900, 970, 1430);
        place(active, 1350, 1100, 655, 655, 0.16, 25);
      } else if (scene === 2) {
        g.fillStyle = '#211f24';
        g.fillRect(99, 87, 1602, 1626);
        seals.forEach((im, i) =>
          place(im, 380 + (i % 3) * 520, 380 + Math.floor(i / 3) * 520, 460, 460, 0.013 * Math.sin(i * 87))
        );
        for (let i = 0; i < 9; i++) {
          const x = 125 + (i % 3) * 520,
            y = 125 + Math.floor(i / 3) * 520;
          g.lineWidth = 4;
          g.strokeStyle = '#ccc9';
          g.strokeRect(x, y, 510, 510);
          shine(x, y, 510, 510, light * 0.61);
        }
      } else if (scene === 3) {
        for (let i = 0; i < 8; i++)
          place(
            seals[i % seals.length],
            900 + 680 * Math.cos(i * 0.785),
            900 + 630 * Math.sin(i * 0.785),
            510,
            510,
            i * 1.6 - 0.35,
            16
          );
        place(active, 900, 900, 720, 720, -0.14, 35);
      } else if (scene === 4) {
        for (let i = 18; i >= 0; i--)
          place(
            i ? seals[i % seals.length] : active,
            880 + i * 3,
            830 + i * 9,
            1050,
            1050,
            0.11 + Math.sin(i) * 0.02,
            4
          );
      } else {
        g.fillStyle = '#2b2024';
        g.fillRect(132, 220, 1536, 1300);
        drawReleaseLabel(g, card.brandLeft, 900, 381, 1390, 80, '#f7db8c');
        seals
          .slice(0, 6)
          .forEach((im, i) => place(im, 440 + (i % 3) * 460, 710 + Math.floor(i / 3) * 490, 412, 412, 0, 13));
        g.fillStyle = '#b48956';
        g.fillRect(55, 1480, 1690, 96);
        g.fillRect(120, 931, 1560, 37);
      }
    }
    for (const el of area.querySelectorAll('input:not([type=file]),select')) el.oninput = draw;
    labEl('photo20').onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const url = URL.createObjectURL(f);
      try {
        toy = await loadImageElement(url);
        if (pic.isConnected) draw();
      } catch (err) {
        showLabError(err);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    labEl('savePhoto20').disabled = false;
    labEl('savePhoto20').onclick = () => downloadCanvasPng(canvas, pressName(s, ui.activeIdx) + '_mockup');
    draw();
  } catch (err) {
    showLabError(err);
  }
}

const LAB_I18N_WORDS = new Map(
  `Layers|レイヤー|圖層|图层|레이어|เลเยอร์
History|履歴|歷史|历史|기록|ประวัติ
Design Lab|デザインラボ|設計工房|设计工坊|디자인 랩|ห้องออกแบบ
Variations|バリエーション|變化|变化|변형|รูปแบบ
Borders|枠|框線|边框|테두리|กรอบ
Kit themes|セットテーマ|套組主題|套装主题|세트 테마|ธีมชุด
Colourways|配色|配色|配色|배색|ชุดสี
Foil|箔|箔膜|箔膜|박|ฟอยล์
Rarity|レア度|稀有度|稀有度|희귀도|ความหายาก
Artwork|原画|圖稿|图稿|원화|งานภาพ
Builder|怪獣作成|怪獸製作|怪兽制作|괴수 제작|สร้างสัตว์ประหลาด
Vectors|ベクター|向量|矢量|벡터|เวกเตอร์
Cuts|型抜き|模切|模切|칼선|ไดคัท
Mockups|商品見本|商品模擬|商品模拟|목업|ภาพจำลอง
Releases|商品制作|發行製作|发行制作|발매 제작|ผลิตสินค้า
Print run|印刷部数|印量|印量|인쇄 수량|จำนวนพิมพ์
ICC proof|ICC 校正|ICC 校樣|ICC 校样|ICC 교정|ปรู๊ฟ ICC
Close ×|閉じる ×|關閉 ×|关闭 ×|닫기 ×|ปิด ×
Choose a design|デザインを選択|選擇設計|选择设计|디자인 선택|เลือกแบบ
Apply to series|全シリーズに適用|套用至系列|应用到系列|시리즈에 적용|ใช้ทั้งชุด
Apply to plate|この版に適用|套用至本版|应用到本版|현재 판에 적용|ใช้กับแผ่นนี้
Roll 24|24案を生成|產生24款|生成24款|24개 생성|สุ่ม 24 แบบ
Show starred|お気に入り|顯示收藏|显示收藏|즐겨찾기|แสดงรายการโปรด
Show all|すべて表示|顯示全部|显示全部|모두 표시|แสดงทั้งหมด
Add starred as plates|お気に入りを追加|新增收藏版|添加收藏版|즐겨찾기 추가|เพิ่มแบบที่ติดดาว
Contact sheet PNG|一覧 PNG|一覽 PNG|一览 PNG|모음 PNG|แผ่นรวม PNG
Backing card|台紙|背卡|背卡|배경카드|การ์ดรอง
Border|枠|框線|边框|테두리|กรอบ
Layout|配置|版面|布局|배치|เค้าโครง
Type|書体|字體|字体|서체|ตัวอักษร
Palette|色見本|色盤|调色板|팔레트|จานสี
Background|背景|背景|背景|배경|พื้นหลัง
Desk reflection|反射光|反光|反光|반사광|แสงสะท้อน
Motion tilt|端末の傾き|裝置傾斜|设备倾斜|기울기|การเอียง
Monster builder|怪獣メーカー|怪獸製作器|怪兽制作器|괴수 만들기|สร้างสัตว์ประหลาด
Head|頭|頭部|头部|머리|หัว
Horns|角|角|角|뿔|เขา
Eyes|目|眼睛|眼睛|눈|ตา
Nose|鼻|鼻子|鼻子|코|จมูก
Mouth|口|嘴|嘴|입|ปาก
Extras|装飾|裝飾|装饰|장식|ส่วนเสริม
Lock|固定|鎖定|锁定|잠금|ล็อก
Mutate|変異|變異|变异|변이|สุ่มเปลี่ยน
Adjust|調整|調整|调整|조정|ปรับ
Size|サイズ|大小|大小|크기|ขนาด
Rotation|回転|旋轉|旋转|회전|หมุน
Head SVG|頭部 SVG|頭部 SVG|头部 SVG|머리 SVG|หัว SVG
Apply artwork|原画を適用|套用圖稿|应用图稿|원화 적용|ใช้ภาพ
Monster breakout|枠の飛び出し|突破邊框|突破边框|프레임 돌출|ภาพทะลุกรอบ
Behind frame|枠の後ろ|框後|框后|프레임 뒤|หลังกรอบ
Over frame|枠の前|框前|框前|프레임 앞|หน้ากรอบ
Over frame and title|枠と題名の前|框與標題前|框与标题前|제목과 틀 앞|หน้ากรอบและชื่อ
Paint foreground|前景を描く|繪製前景|绘制前景|전경 칠하기|ระบายด้านหน้า
Brush|ブラシ|筆刷|画笔|브러시|แปรง
Erase|消しゴム|擦除|擦除|지우기|ลบ
Undo stroke|一筆戻す|復原筆畫|撤销笔画|획 취소|ย้อนเส้น
Clear|消去|清除|清除|지우기|ล้าง
Head scale|頭部サイズ|頭部比例|头部比例|머리 크기|ขนาดหัว
Vector artwork|ベクター原画|向量圖稿|矢量图稿|벡터 원화|ภาพเวกเตอร์
Colours|色数|色數|色数|색상 수|จำนวนสี
Omit tiny paths|細部を省略|省略微小路徑|省略微小路径|작은 경로 생략|ละเส้นเล็ก
Trace head|トレース|描圖|描摹|추적|ลอกเส้น
Restore original SVG|元のSVGに戻す|還原SVG|恢复SVG|원본 SVG 복원|คืนค่า SVG
Save head SVG|頭部SVGを保存|儲存頭部SVG|保存头部SVG|머리 SVG 저장|บันทึกหัว SVG
Vector editor|ベクター編集|向量編輯|矢量编辑|벡터 편집|แก้ไขเวกเตอร์
Shape|図形|形狀|形状|도형|รูปทรง
Stroke|線|筆畫|描边|선|เส้น
Fill|塗り|填色|填色|채우기|สีพื้น
Width|幅|寬|宽|너비|ความกว้าง
Height|高さ|高|高|높이|ความสูง
Depth|奥行き|深度|深度|깊이|ความลึก
Scale|倍率|比例|比例|배율|มาตราส่วน
Hide / show|表示切替|隱藏或顯示|隐藏或显示|표시 전환|ซ่อนหรือแสดง
Reset|初期化|重設|重置|초기화|รีเซ็ต
Contour cut|輪郭カット|輪廓切割|轮廓切割|윤곽 자르기|ตัดตามขอบ
Cut margin in mm|余白 mm|邊距 mm|边距 mm|여백 mm|ระยะขอบ มม.
Preview cut|カット確認|預覽切線|预览切线|칼선 미리보기|ดูแนวตัด
Cut only|カット線のみ|僅切線|仅切线|칼선만|เฉพาะเส้นตัด
Product mockups|商品見本|商品模擬|商品模拟|상품 목업|ภาพจำลองสินค้า
Scene|場面|場景|场景|장면|ฉาก
Surface|台面|桌面|桌面|표면|พื้นผิว
Toy size|玩具サイズ|玩具尺寸|玩具尺寸|장난감 크기|ขนาดของเล่น
Toy height|縦位置|垂直位置|垂直位置|세로 위치|ตำแหน่งแนวตั้ง
Light|光|光線|光线|조명|แสง
Release desk|商品制作|發行製作|发行制作|상품 제작|ผลิตสินค้า
Product|商品|商品|商品|상품|สินค้า
First|開始|起始|起始|시작|เริ่ม
Last|終了|結束|结束|끝|สิ้นสุด
Edition|限定数|總量|总量|총수량|ทั้งรุ่น
Prefix|接頭辞|前綴|前缀|접두어|คำนำหน้า
Message|メッセージ|訊息|信息|메시지|ข้อความ
QR link|QRリンク|QR連結|QR链接|QR 링크|ลิงก์ QR
Hide secrets|シークレットを隠す|隱藏隱藏款|隐藏隐藏款|시크릿 숨기기|ซ่อนแบบลับ
Preview|プレビュー|預覽|预览|미리보기|ดูตัวอย่าง
Serial ZIP|連番 ZIP|序號 ZIP|序号 ZIP|일련번호 ZIP|เลขชุด ZIP
Numbered card back|連番カード裏|編號卡背|编号卡背|번호 카드 뒷면|หลังการ์ดมีหมายเลข
Certificate|証明書|證書|证书|인증서|ใบรับรอง
Numbered seal|連番シール|編號貼紙|编号贴纸|번호 스티커|สติกเกอร์มีหมายเลข
Collector checklist|収集リスト|收藏清單|收藏清单|수집 목록|รายการสะสม
Toy catalogue|玩具カタログ|玩具目錄|玩具目录|완구 목록|แค็ตตาล็อก
Toy passport|玩具パスポート|玩具護照|玩具护照|완구 여권|พาสปอร์ตของเล่น
Hang tag|下げ札|吊牌|吊牌|행택|ป้ายแขวน
Thank-you card|お礼状|感謝卡|感谢卡|감사 카드|การ์ดขอบคุณ
Business card|名刺|名片|名片|명함|นามบัตร
Capsule insert|カプセル台紙|扭蛋插卡|扭蛋插卡|캡슐 카드|การ์ดแคปซูล
Lottery ticket|抽選券|抽獎券|抽奖券|추첨권|บัตรจับรางวัล
Instruction leaflet|説明書|說明書|说明书|설명서|ใบแนะนำ
Blind box|ブラインド箱|盲盒|盲盒|랜덤 상자|กล่องสุ่ม
Authenticity seal|認証シール|認證貼紙|认证贴纸|정품 스티커|สติกเกอร์รับรอง
Save counts|数量を保存|儲存數量|保存数量|수량 저장|บันทึกจำนวน
Save & export PDF|保存してPDF出力|儲存並匯出PDF|保存并导出PDF|저장 및 PDF 출력|บันทึกและส่งออก PDF
Reset to automatic|自動に戻す|恢復自動|恢复自动|자동으로 복귀|คืนค่าอัตโนมัติ
Proof plate|この版を校正|校樣本版|校样本版|현재 판 교정|ปรู๊ฟแผ่น
Check series|全版を確認|檢查系列|检查系列|시리즈 검사|ตรวจทั้งชุด
Proof PNG|校正 PNG|校樣 PNG|校样 PNG|교정 PNG|ปรู๊ฟ PNG
Report JSON|報告 JSON|報告 JSON|报告 JSON|보고서 JSON|รายงาน JSON
Ink limit %|総インキ量 %|總墨量 %|总墨量 %|잉크 한도 %|จำกัดหมึก %
Make a sticker|シールを作る|製作貼紙|制作贴纸|스티커 만들기|สร้างสติกเกอร์
Quick guide|使い方|快速指南|快速指南|빠른 안내|คู่มือย่อ
Try a sample above or upload your artwork. Name the character, pick a collection and save your sticker. Switch to Studio for detailed editing or Production for printing.|上の見本か自分の画像を選び、名前とデザインを決めて保存します。細かい調整は編集、印刷は印刷準備へ。|選擇範例或上傳圖片，輸入名稱，挑選系列並儲存。進階編輯請選工作室，印刷請選印刷準備。|选择示例或上传图片，输入名称，挑选系列并保存。高级编辑请选择工作室，印刷请选择印刷准备。|샘플이나 그림을 고르고 이름과 디자인을 선택한 뒤 저장하세요. 편집은 스튜디오에서, 인쇄는 제작에서 하세요.|เลือกตัวอย่างหรืออัปโหลดภาพ ตั้งชื่อ เลือกชุดและบันทึก แก้ไขในสตูดิโอหรือเตรียมพิมพ์ในโหมดผลิต
Upload artwork, choose a look and export. Plate edits affect one sticker. Series edits affect shared cards.|原画を選び、デザインを決めて書き出します。「個別」はこのシールのみ、「共通」は共通台紙に反映されます。|上傳圖片，選擇風格並匯出。單張僅更改目前貼紙，共用會更改共用背卡。|上传图片，选择风格并导出。单张仅更改当前贴纸，共用会更改共用背卡。|그림을 올리고 스타일을 고른 뒤 내보내세요. 개별은 현재 스티커에만, 공통은 공유 카드에 적용됩니다.|อัปโหลดภาพ เลือกสไตล์แล้วส่งออก แบบเดี่ยวใช้กับสติกเกอร์นี้ แบบรวมใช้กับการ์ดที่ใช้ร่วมกัน
01　Artwork & identity|01　原画と名前|01　圖案與名稱|01　图案与名称|01　그림과 이름|01　ภาพและชื่อ
03　Links & QR|03　リンクとQRコード|03　連結與 QR 碼|03　链接与二维码|03　링크 및 QR|03　ลิงก์และ QR
04　Save & export|04　保存と書き出し|04　儲存與匯出|04　保存与导出|04　저장 및 내보내기|04　บันทึกและส่งออก
Plate|個別|單張|单张|개별|เดี่ยว
Series|共通|共用|共用|공통|รวม
Sticker No.|シール番号|貼紙編號|贴纸编号|스티커 번호|เลขสติกเกอร์
Japanese name / Kanji (optional)|日本語名・漢字（任意）|日文名稱／漢字（選填）|日文名称／汉字（选填）|일본어 이름 / 한자 (선택)|ชื่อญี่ปุ่น / คันจิ (ไม่บังคับ)
Store / brand|店名・ブランド|店名／品牌|店名／品牌|상점 / 브랜드|ร้าน / แบรนด์
Series name|シリーズ名|系列名稱|系列名称|시리즈 이름|ชื่อชุด
Customise|カスタマイズ|自訂|自定义|맞춤 설정|ปรับแต่ง
Foil stock|箔の種類|箔材|箔材|박 종류|ชนิดฟอยล์
Show QR on card back|台紙裏にQRコードを表示|在背面顯示 QR 碼|在背面显示二维码|뒷면에 QR 표시|แสดง QR ด้านหลัง
Save complete sticker & card kit (.ZIP)|シールと台紙一式を保存（ZIP）|儲存貼紙與背卡套組（ZIP）|保存贴纸与背卡套装（ZIP）|스티커 및 카드 세트 저장 (ZIP)|บันทึกชุดสติกเกอร์และการ์ด (ZIP)
Handles|ハンドル|控制點|控制点|조절점|จุดปรับ
View|表示|顯示|显示|보기|มุมมอง
Expand|拡大|放大|放大|확대|ขยาย
Shrink|縮小|縮小|缩小|축소|ย่อ
Expand editor ▴|編集欄を広げる ▴|展開編輯區 ▴|展开编辑区 ▴|편집 영역 확장 ▴|ขยายตัวแก้ไข ▴
Show more preview ▾|プレビューを広げる ▾|放大預覽 ▾|放大预览 ▾|미리보기 확장 ▾|ขยายตัวอย่าง ▾
Balanced view ▴|標準表示 ▴|標準檢視 ▴|标准视图 ▴|기본 보기 ▴|มุมมองปกติ ▴
01　Artwork & name|01　画像と名前|01　圖案與名稱|01　图案和名称|01　그림과 이름|01　ภาพและชื่อ
02　Choose a look|02　デザイン|02　選擇風格|02　选择风格|02　스타일 선택|02　เลือกสไตล์
03　Save your sticker|03　シールを保存|03　儲存貼紙|03　保存贴纸|03　스티커 저장|03　บันทึกสติกเกอร์
Upload artwork|画像を選択|上傳圖片|上传图片|이미지 올리기|อัปโหลดภาพ
Browse all 15 collections|全15コレクションを見る|瀏覽全部 15 個系列|浏览全部 15 个系列|컬렉션 15개 모두 보기|ดูทั้ง 15 คอลเลกชัน
Surprise me|おまかせ|隨機搭配|随机搭配|무작위 조합|สุ่มชุด
★ Save style|★ スタイル保存|★ 儲存風格|★ 保存风格|★ 스타일 저장|★ บันทึกสไตล์
Download sticker PNG|シールPNGを保存|下載貼紙 PNG|下载贴纸 PNG|스티커 PNG 저장|ดาวน์โหลด PNG
Store / business name|店名・屋号|商店／公司名稱|店铺／公司名称|상점 / 업체명|ชื่อร้าน / ธุรกิจ
Character name|キャラクター名|角色名稱|角色名称|캐릭터 이름|ชื่อตัวละคร
Pan|手のひら|平移|平移|이동|เลื่อน
Create|作成|建立|创建|만들기|สร้าง
Collections|コレクション|系列|系列|컬렉션|คอลเลกชัน
Favourites|お気に入り|我的最愛|收藏|즐겨찾기|รายการโปรด
Recent|最近使ったスタイル|最近使用|最近使用|최근 사용|ล่าสุด
Search|検索|搜尋|搜索|검색|ค้นหา
Simple|簡易|簡易|简易|간단|แบบง่าย
Studio|編集|工作室|工作室|스튜디오|สตูดิโอ
Production|印刷準備|印刷準備|印刷准备|제작|การผลิต
Add head|頭部を追加|新增頭部|添加头部|머리 추가|เพิ่มหัว
Preflight|印刷前確認|印前檢查|印前检查|인쇄 전 검사|ตรวจงาน
Sticker exports|シール出力|匯出貼紙|导出贴纸|스티커 출력|ส่งออกสติกเกอร์
Card exports|カード出力|匯出卡片|导出卡片|카드 출력|ส่งออกการ์ด
Compare foils|箔を比較|對比箔膜|对比箔膜|포일 비교|เทียบฟอยล์
Bag Studio|袋入り見本|袋裝模擬|袋装模拟|봉투 스튜디오|จำลองถุง
Light table|透過・光沢確認|燈箱檢視|灯箱检视|라이트 테이블|โต๊ะไฟตรวจงาน
Card fit|台紙合わせ|背卡對位|背卡对位|카드 맞춤|เช็คขนาดการ์ด
Surfaces|表面加工|表面材質|表面材质|표면 마감|ผิววัสดุ
Lettering|和文レタリング|日文字體|日文字体|일본어 레터링|จัดอักษรญี่ปุ่น
Series names|シリーズ名簿|系列名稱|系列名称|시리즈 이름|รายชื่อชุด
Print check|印刷チェック|印刷檢查|印刷检查|인쇄 검사|ตรวจก่อนพิมพ์
Layout check|配置チェック|版面檢查|版面检查|레이아웃 검사|ตรวจเลย์เอาต์
Hanko|落款・はんこ|印章產生器|印章生成器|도장 생성기|สร้างตราประทับ`
    .split('\n')
    .map((line) => {
      const a = line.split('|');
      return [a[0], a];
    })
);
const labOrigTextMap = new WeakMap();
function translateLabDom() {
  const idx = Math.max(0, STUDIO_LANGS.indexOf(studioLang));
  for (const el of document.querySelectorAll(
    '#pressLab,#compactToolsBar,#btnLabSearch,#explore,#workspaceTabs,#panDesk,#selWorkspace,#btnLayers,#btnExpandStage,#btnToggleHandles,#mobileSheetHandle,#btnStageViewMenu'
  )) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (n.parentElement.closest('svg,article,pre,#labRows,textarea')) continue;
      const word = n.data.trim(),
        key = labOrigTextMap.get(n) || word,
        row = LAB_I18N_WORDS.get(key);
      if (!row) continue;
      labOrigTextMap.set(n, key);
      if (word !== row[idx]) n.data = n.data.replace(word, row[idx]);
    }
  }
}
function observeLabLocale(dlg) {
  const observer = new MutationObserver(translateLabDom);
  for (const el of [dlg, labEl('compactToolsBar')]) observer.observe(el, { childList: true, subtree: true });
  translateLabDom();
}

for (const [key, label] of Object.entries({
  'Front and back': '表と裏',
  Front: '表',
  Back: '裏',
  Insert: '封入物',
  'Card with seal': 'シール付き台紙',
  'Loose seal': 'シールのみ',
  'Figure only': 'フィギュアのみ',
  'Clear stock': '透明素材',
  'No white ink': '白インクなし',
  'Spot white mask': '白版',
  Finish: '仕上げ',
  'Clear cello': '透明フィルム',
  'Frosted matte': '半透明マット',
  'Tinted vinyl': '色付きビニール',
  Staples: 'ホチキス留め',
  '1 · Centre': '中央1か所',
  '2 · Sides': '両端2か所',
  '3 · Wide': '3か所',
  Background: '背景',
  'Warm paper': '生成りの紙',
  Charcoal: 'チャコール',
  'Cool grey': 'クールグレー',
  Transparent: '透明',
  'Visible bag length': '袋の見える長さ',
  'Shared photo': '共通写真',
  'Photo size': '写真の大きさ',
  'Remove shared photo': '共通写真を削除',
  'All views ZIP': '全方向の画像（ZIP）',
  'Save setup': '設定を保存',
  'Match photos by filename': 'ファイル名で写真を照合',
  'PNG views': 'PNGの構図',
  'Front and back together': '表裏を並べる',
  'Front only': '表のみ',
  'Back only': '裏のみ',
  'All three views': '全3種',
  Pixels: 'ピクセル数',
  'A4 contact sheet': 'A4一覧表',
  'Series ZIP': 'シリーズ一括出力（ZIP）',
  'Card sleeve': '台紙入り',
  'PNG at trim': '仕上がりサイズのPNG',
  'Omit background in print exports': '印刷用データから背景を除く',
  'Keep this surface during Shuffle and Variations': 'シャッフルやバリエーション作成時も表面加工を維持',
  'Save settings': '設定を保存',
  'Copy surface and lock setting to series': '表面加工と固定設定をシリーズ全体に適用',
  'Checks indicate transparency. Sleeve lighting and moving reflections are preview effects.':
    '市松模様は透明部分です。スリーブの照明や反射の動きはプレビュー専用です。',
  'Series names': 'シリーズ名簿',
  Lettering: '和文レタリング',
  Surfaces: '表面加工',
  'Card fit': '台紙合わせ',
  'Light table': '透過・光沢確認',
  'Bag Studio': '袋入り見本',
  'Print check': '印刷チェック',
  View: '表示',
  Seal: 'シール',
  Sleeve: '台紙入り',
  'Side by side': '並べて表示',
  'Studio background': '撮影背景',
  Ivory: 'アイボリー',
  Graphite: '墨色',
  'Deep teal': '深緑',
  'Light position': '光の位置',
  Gloss: '光沢',
  'Tilt with the light': '光に合わせて傾ける',
  'Inspect spot white in pink': '白版をピンクで確認',
  Play: '再生',
  Pause: '一時停止',
  'Loop GIF': 'ループGIF',
  'Drag across the preview to move the light. Both views use the same seal. The card shows through clear areas. Controls affect these previews and downloads only.':
    'プレビューをドラッグすると光が動きます。透明部分から台紙が透けて見えます。設定はこの画面とここからの書き出しにのみ反映されます。',
  'Fit pocket to seal': 'シールに枠を合わせる',
  'Show seal': 'シールを表示',
  'Show card through clear areas': '透明部分に台紙を表示',
  'Print guides': '印刷ガイド',
  'A4 fitting sheet · all sizes': '全サイズの試し刷り（A4）',
  'Inspection view': '確認表示',
  Colour: 'カラー',
  'White mask': '白版',
  'White overlay': '白版の重ね表示',
  'Registration PDF · A4': '見当合わせ用PDF（A4）',
  'Measured width (mm)': '実測幅（mm）',
  'Pink shows spot white in overlay view. Check fine teeth, lettering and edges at full size.':
    '重ね表示では白版がピンクで表示されます。細部や文字、輪郭を原寸でご確認ください。',
}))
  if (!LAB_I18N_WORDS.has(key)) LAB_I18N_WORDS.set(key, [key, label, key, key, key, key]);
