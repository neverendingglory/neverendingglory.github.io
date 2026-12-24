'use strict';

// Workspace preferences stay local. Neither resizing nor focusing changes the print data.
function installDesk392() {
  registerGallery392('sTitleFont', 'fontPreview392');
  registerGallery392('sBorderStyle', 'borderPreview392');
  registerGallery392('cPattern', 'patternPreview392');
  labEl('saveMobile392').onclick = () => labEl('btnSaveJson').click();
  const grip = labEl('resize392'),
    page = document.body;
  const size = (width) => {
    const max = Math.min(560, Math.floor(innerWidth * 0.45));
    const px = Math.max(320, Math.min(max, Math.round(Number(width) || 356)));
    page.style.setProperty('--inspector', px + 'px');
    grip.setAttribute('aria-valuemin', 320);
    grip.setAttribute('aria-valuemax', Math.max(320, max));
    grip.setAttribute('aria-valuenow', px);
    return px;
  };
  const restore = () => size(read39('sidebarWidth', 356));
  restore();
  window.addEventListener('resize', restore);
  grip.onpointerdown = (e) => {
    if (e.button !== 0) return;
    grip.setPointerCapture(e.pointerId);
    page.classList.add('resizing392');
  };
  grip.onpointermove = (e) => {
    if (grip.hasPointerCapture(e.pointerId)) size(e.clientX);
  };
  grip.onlostpointercapture = () => {
    page.classList.remove('resizing392');
    write39('sidebarWidth', Number(grip.getAttribute('aria-valuenow')));
  };
  grip.ondblclick = () => write39('sidebarWidth', size(356));
  grip.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const width = Number(grip.getAttribute('aria-valuenow'));
    write39(
      'sidebarWidth',
      size(e.key === 'Home' ? 320 : e.key === 'End' ? 560 : width + (e.key === 'ArrowLeft' ? -16 : 16))
    );
  };

  const focus = labEl('focus392');
  function setFocus(on) {
    page.classList.toggle('focused392', on);
    focus.setAttribute('aria-pressed', String(on));
    requestAnimationFrame(applyFitZoom);
  }
  focus.onclick = () => setFocus(!page.classList.contains('focused392'));
  document.addEventListener(
    'keydown',
    (e) => {
      if (
        e.key === 'Escape' &&
        page.classList.contains('focused392') &&
        !document.querySelector('dialog[open],:popover-open')
      )
        setFocus(false);
    },
    true
  );

  for (const menu of document.querySelectorAll('.menu392')) {
    const trigger = document.querySelector('[popovertarget="' + menu.id + '"]');
    function align() {
      const rect = trigger.getBoundingClientRect();
      menu.style.top = rect.bottom + 6 + 'px';
      menu.style.right = Math.max(8, Math.min(innerWidth - 232, innerWidth - rect.right)) + 'px';
    }
    menu.addEventListener('beforetoggle', (e) => {
      if (e.newState === 'open') align();
    });
    window.addEventListener('resize', () => {
      if (menu.matches(':popover-open')) align();
    });
    menu.addEventListener('click', (e) => {
      const item = e.target.closest('button,input');
      if (!item) return;
      menu.hidePopover();
      if (item.dataset.output) labEl(item.dataset.output).click();
    });
  }
  const load = labEl('inpLoadJson').parentElement;
  load.tabIndex = 0;
  load.setAttribute('role', 'button');
  load.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      labEl('inpLoadJson').click();
    }
  };
}

// Leave native selectors available for keyboards and project imports.
function registerGallery392(id, label) {
  const source = labEl(id);
  const panel = document.createElement('details');
  panel.className = 'gallery392';
  panel.innerHTML = '<summary id="' + label + '"></summary><div></div>';
  source.after(panel);
  let lang;
  const grid = panel.lastElementChild;
  const fonts = id === 'sTitleFont';
  function sync() {
    for (const item of grid.children) {
      item.setAttribute('aria-pressed', String(item.dataset.value === source.value));
      if (fonts) item.firstElementChild.textContent = labEl('sTitleText').value || '箔';
    }
  }
  function paint() {
    if (!panel.open) return;
    lang = studioLang;
    grid.replaceChildren();
    for (const option of source.options) {
      const value = option.value;
      if (!value || value === 'none' || value === 'match') continue;
      if (fonts && !Object.hasOwn(localFontFaces, value) && !LOCAL_FONTS.some((f) => f.family === value))
        continue;
      const button = makeLabButton(option.textContent, () => {
        source.value = value;
        source.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
      });
      button.type = 'button';
      button.dataset.value = value;
      if (fonts) {
        const sample = document.createElement('span');
        sample.style.fontFamily = JSON.stringify(value);
        sample.style.fontWeight = findFont(value, TITLE_FONTS).weight;
        button.prepend(sample);
      } else button.prepend(renderPatternQuickStrip(value));
      grid.append(button);
    }
    sync();
    const current = grid.querySelector('[aria-pressed=true]');
    if (current) grid.scrollTop = current.offsetTop - grid.offsetTop;
  }
  panel.ontoggle = paint;
  source.addEventListener('change', sync);
  if (fonts) labEl('sTitleText').addEventListener('input', sync);
  panel.refresh392 = () => {
    if (panel.open) lang === studioLang ? sync() : paint();
  };
  return panel;
}
