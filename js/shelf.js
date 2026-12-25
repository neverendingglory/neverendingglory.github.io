'use strict';

function recentIds90() {
  const ids = readStudioPref('opened90', []);
  return Array.isArray(ids) ? ids : [];
}

function goTo90(mode) {
  document.querySelector('.mode-btn[data-mode="' + mode + '"]').click();
  if (mode === 'header-card') openHeader42();
  if (mode === 'ofuda') openOfudaStudio();
}

function editorSwitch90(dialog) {
  const done = dialog.querySelector('#done42, #ofudaDoneBtn');
  if (!done) return;
  const select = document.createElement('select');
  select.className = 'switch90';
  const label = pickEnJa('Switch to…', '切り替え…');
  select.setAttribute('aria-label', label);
  select.add(new Option(label, ''));
  for (const button of document.querySelectorAll('#headerViewModes .mode-btn')) {
    if (button.dataset.mode === (done.id === 'done42' ? 'header-card' : 'ofuda')) continue;
    select.add(new Option(button.textContent.trim(), button.dataset.mode));
  }
  select.onchange = () => {
    const mode = select.value;
    select.value = '';
    if (!mode) return;
    done.click();
    if (!dialog.open) goTo90(mode);
  };
  done.before(select);
}

async function openShelf90() {
  if (labEl('drawer90')) return;
  const t = pickEnJa;
  const dialog = document.createElement('dialog');
  dialog.id = 'drawer90';
  dialog.setAttribute('aria-labelledby','title90');
  document.body.append(dialog);
  dialog.onclose = () => dialog.remove();
  dialog.onkeydown = e => e.stopPropagation();
  function add(parent, tag, label, action) {
    const node = document.createElement(tag);
    if (label) node.textContent = label;
    if (action) node.onclick = action;
    parent.append(node);
    return node;
  }
  const head = add(dialog,'header');
  add(head,'strong',t('★  Favourites & recents','★  お気に入り・履歴')).id = 'title90';
  add(head,'button','×',()=>dialog.close()).setAttribute('aria-label',t('Close','閉じる'));
  const nav = add(dialog,'nav');
  const search = add(dialog,'input');
  search.type = 'search';
  search.placeholder = t('Search this list…','リスト内を検索…');
  search.setAttribute('aria-label',search.placeholder);
  const area = add(dialog,'div');
  area.className = 'items90';
  const raw = readStudioPref('stars90', []);
  const stars = new Set(Array.isArray(raw) ? raw : []);
  const sections = [t('Recent','最近'),t('Favourites','お気に入り'),t('Borders','飾り枠'),t('Foils','箔'),t('Templates','テンプレート')];
  let tab = 0, projects, busy = false;
  sections.forEach((label,i)=>add(nav,'button',label,()=>{
    tab = i;
    search.value = '';
    paint();
  }));
  const materials = [];
  for (const [id,kind] of [['sBorderStyle',2],['sHoloStyle',3]]) {
    const select = labEl(id);
    for (const opt of select.options) {
      if (!opt.value || opt.disabled || opt.value === 'custom21') continue;
      materials.push({kind,key:id+'/'+opt.value,name:opt.textContent.trim(),run:()=>{
        if (!['kit','sticker'].includes(ui.mode)) goTo90('sticker');
        if (kind === 3) stickers[ui.activeIdx].backdrop = 'holo';
        select.value = opt.value;
        select.dispatchEvent(new Event('change',{bubbles:true}));
        syncAllControls();
      }});
    }
  }
  for (const strip of [false,true]) {
    const prefix = strip ? t('Ofuda','お札') : t('Header','ヘッダー');
    for (const tpl of strip ? OFUDA_STUDIO_TEMPLATES : HEADER_SHOWCASE_PRESETS) {
      materials.push({kind:4,key:(strip?'o/':'h/')+tpl.id,
        name:prefix+' · '+pickLocaleLabel(tpl.label.split('|')),run:()=>{
          goTo90(strip?'ofuda':'header-card');
          document.querySelector((strip?'#ofudaStudioModal [data-ofuda-tpl':'#studio42 [data-showcase')+'="'+tpl.id+'"]').click();
        }});
    }
  }
  function paint() {
    area.replaceChildren();
    area.scrollTop = 0;
    [...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(tab===i)));
    const query = search.value.trim().toLowerCase();
    let count = 0;
    function group(title,items) {
      const rows = items.filter(item=>item.name.toLowerCase().includes(query));
      if (!rows.length) return;
      count += rows.length;
      add(area,'h3',title);
      for (const item of rows) {
        const row = add(area,'div');
        const action = add(row,'button',item.name,async()=>{
          if (busy || item.active) return;
          busy = true;
          try {
            if (item.project) {
              if (!await loadSavedProjectById(item.project)) throw new Error('Missing project');
              dialog.close();
            } else {
              dialog.close();
              item.run();
            }
          } catch (e) {
            toast(t('Unable to open this item','項目を開けませんでした'));
            console.error(e);
          } finally { busy = false; }
        });
        if (item.active) {
          action.disabled = true;
          add(row,'small',t('Current','編集中'));
        }
        if (!item.key) continue;
        const star = add(row,'button');
        star.dataset.star = item.key;
        star.setAttribute('aria-label',t('Favourite','お気に入り')+' · '+item.name);
        function update() {
          star.textContent = stars.has(item.key) ? '★' : '☆';
          star.setAttribute('aria-pressed',String(stars.has(item.key)));
        }
        update();
        star.onclick = () => {
          const next = new Set(stars);
          if (!next.delete(item.key)) next.add(item.key);
          if (!writeStudioPref('stars90',[...next])) return;
          if (next.has(item.key)) stars.add(item.key);
          else stars.delete(item.key);
          update();
          if (tab === 1) {
            const pos = area.scrollTop;
            paint();
            area.scrollTop = pos;
            nav.children[1].focus();
          }
        };
      }
    }
    if (tab === 0) {
      const ordered = new Map((projects || []).map(p=>[p.id,p]));
      const ids = new Set([activeProjectId,...recentIds90(),...ordered.keys()]);
      group(t('Recent projects','最近のプロジェクト'),[...ids].filter(id=>ordered.has(id)).slice(0,6)
        .map(id=>({name:ordered.get(id).name,project:id,active:id===activeProjectId})));
    }
    if (tab < 2) {
      const styles = readStudioPref(tab?'saved':'recent',[]);
      if (Array.isArray(styles)) group(t('Styles','スタイル'),styles.filter(s=>s?.style && s.card).map(s=>({
        name:String(s.name || t('Style','スタイル')),run:()=>{
          if (!['kit','sticker'].includes(ui.mode)) goTo90('kit');
          applyStylePatch(s);
        }
      })));
    }
    for (const i of [2,3,4]) {
      if (tab !== 1 && tab !== i) continue;
      group(sections[i],materials.filter(m=>m.kind===i && (tab!==1 || stars.has(m.key))));
    }
    if (!count) add(area,'p',query?t('No matches','一致する項目はありません'):tab===1?
      t('Star a border, foil or template to keep it here.','枠・箔・テンプレートに☆を付けてください。'):
      t('Save a project or apply a collection to see it here.','プロジェクトを保存するか、コレクションを適用してください。'));
  }
  search.oninput = paint;
  paint();
  dialog.showModal();
  projects = await listSavedProjects();
  if (dialog.open && tab===0) paint();
}

function shelfLabel90() {
  const button = labEl("shelf90");
  button.title = pickEnJa("Favourites and recent designs", "お気に入りと最近のデザイン");
  button.setAttribute("aria-label", button.title);
}
window.addEventListener("load",shelfLabel90);
labEl("shelf90").onpointerenter = shelfLabel90;
labEl('shelf90').onclick = openShelf90;
