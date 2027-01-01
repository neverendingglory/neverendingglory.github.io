'use strict';
// batch photo matcher (matches badge or title, never blind list order)
// saves you from accidentally putting mothra's head on mecha-g's card
function matchPhotoToPlate(name, rows) {
  const key = (v) =>
    String(v ?? '')
      .normalize('NFKC')
      .toLowerCase()
      .trim()
      .replace(/[\s_.-]+/g, ' ');
  const number = (v) => key(v).replace(/^0+(?=\d+$)/, '');
  const stem = key(name.replace(/\.[^.]+$/, ''));
  if (!stem) return -1;
  const first = stem.split(' ')[0],
    rest = stem.slice(first.length).trim();
  const matches = rows.filter(({ s }) => {
    const badge = number(s.badgeNum),
      title = key(s.titleText);
    return stem === title || number(stem) === badge || (rest && number(first) === badge && rest === title);
  });
  return matches.length === 1 ? matches[0].i : -1;
}

function wireSeriesPhotoMatcher(kit, rows, getShown, isBusy, setBusy, updatePhoto) {
  const by = (id) => kit.querySelector('#' + id),
    review = by('photo-review-box'),
    bulk = by('bulk27'),
    report = by('report26');
  let urls = [];
  function discard() {
    urls.forEach((u) => URL.revokeObjectURL(u));
    urls = [];
    review.replaceChildren();
    review.hidden = true;
    bulk.value = '';
  }
  const watch = new MutationObserver(() => {
    if (!kit.isConnected) {
      discard();
      watch.disconnect();
    }
  });
  watch.observe(kit.closest('section'), { childList: true, subtree: true });
  function refresh() {
    for (const { line, s } of rows) {
      const url = getArtAsset(s.photo27),
        img = line.querySelector('img');
      if (url) img.src = url;
      else img.removeAttribute('src');
      line.querySelector('.photo-pick-btn span').textContent = url
        ? 'Replace'
        : s.photo27
          ? 'Missing'
          : 'Add photo';
      line.querySelector('button').disabled = !s.photo27;
      line.classList.toggle('has-photo-match', !!url);
    }
  }
  async function assign(changes) {
    if (isBusy() || !changes.length) return;
    const enabled = Array.from(kit.querySelectorAll('input,button,select')).filter((n) => !n.disabled);
    enabled.forEach((n) => (n.disabled = true));
    setBusy(true);
    const staged = [];
    try {
      for (const { row, file } of changes) {
        if (!kit.isConnected) return;
        if (file && !['image/webp', 'image/jpeg', 'image/png'].includes(file.type))
          throw Error('Choose a PNG, JPEG or WebP photo.');
        const data = file ? await readLayerImageFile(file) : null;
        const decoded = data && row.i === getShown() ? await loadImageElement(data) : null;
        staged.push({ row, data, decoded });
      }
      if (
        !kit.isConnected ||
        !kit.closest('dialog')?.open ||
        staged.some(({ row }) => stickers[row.i] !== row.s)
      )
        return;
      const changed = staged.filter(({ row, data }) =>
        data ? getArtAsset(row.s.photo27) !== data : !!row.s.photo27
      );
      for (const { row, data } of changed) row.s.photo27 = data ? registerArtAsset(data) : null;
      if (changed.length) {
        commitHistoryNow();
        const current = changed.find((x) => x.row.i === getShown());
        if (current || changed.some((x) => x.data))
          updatePhoto(
            current?.decoded,
            changed.some((x) => x.data),
            !!current
          );
      }
      report.textContent = changed.length
        ? changed.length + ' plate photo assignments updated. Undo on the main desk.'
        : 'No changes.';
      return true;
    } catch (e) {
      report.textContent = 'No assignments changed. ' + e.message;
      return false;
    } finally {
      if (kit.isConnected) {
        enabled.forEach((n) => (n.disabled = false));
        setBusy(false);
        refresh();
      }
    }
  }
  for (const row of rows) {
    row.file.onchange = async () => {
      const file = row.file.files[0];
      if (file) await assign([{ row, file }]);
      row.file.value = '';
    };
    row.line.querySelector('button').onclick = () => assign([{ row, file: null }]);
  }
  refresh();
  bulk.onchange = () => {
    const files = Array.from(bulk.files);
    if (!files.length || isBusy()) return;
    discard();
    review.hidden = false;
    review.innerHTML =
      '<p>Match the badge, title or both, such as 03_Tengu.png. Review replacements before applying. Skipped files leave existing photos alone.</p><div class="photoMatchList"></div><p role="status"></p><div class="labTools"><button class="primary">Apply matches</button><button>Discard</button></div>';
    const [apply, close] = review.querySelectorAll('button'),
      info = review.querySelector('[role=status]');
    close.onclick = discard;
    const guesses = files.map((f) => matchPhotoToPlate(f.name, rows));
    const proposals = files.map((file, j) => {
      const entry = document.createElement('label'),
        img = document.createElement('img'),
        name = document.createElement('span'),
        select = document.createElement('select');
      const url = URL.createObjectURL(file);
      urls.push(url);
      img.src = url;
      img.alt = '';
      img.loading = 'lazy';
      name.textContent = file.name;
      select.add(new Option('Skip file', '-1'));
      for (const row of rows)
        select.add(
          new Option(
            (row.s.badgeNum || row.i + 1) +
              ' · ' +
              (row.s.titleText || 'Untitled') +
              (row.s.photo27 ? ' (replace)' : ''),
            row.i
          )
        );
      const guess = guesses[j];
      if (guess >= 0 && guesses.indexOf(guess) === guesses.lastIndexOf(guess)) select.value = String(guess);
      select.onchange = validate;
      entry.append(img, name, select);
      review.querySelector('.photoMatchList').append(entry);
      return { file, select };
    });
    function validate() {
      const ids = proposals.map((p) => +p.select.value).filter((i) => i >= 0);
      const conflict = ids.length !== new Set(ids).size;
      apply.disabled = conflict || !ids.length;
      info.textContent = conflict
        ? 'Choose only one file per plate.'
        : ids.length +
          ' assigned · ' +
          ids.filter((i) => rows[i].s.photo27).length +
          ' replacements · ' +
          (files.length - ids.length) +
          ' skipped';
    }
    validate();
    apply.onclick = async () => {
      const changes = proposals
        .filter((p) => +p.select.value >= 0)
        .map((p) => ({ row: rows[+p.select.value], file: p.file }));
      if (await assign(changes)) discard();
    };
  };
}
