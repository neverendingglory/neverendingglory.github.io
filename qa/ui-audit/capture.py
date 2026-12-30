"""Visual checkpoints for the comprehensive sweep. No browser is needed to plan them."""
import hashlib
import io
import json
from pathlib import Path

from PIL import Image

PRIORITY = ((1920, 1080), (390, 844))
DEFAULT_LIMIT = 200


def layout_key(row):
    """Identify a destination, ignoring edits, scroll offsets and transient controls."""
    action = row['action']
    if action.startswith(('~', '?', '@', 'fixture ', 'visible ', 'value ', 'focus ', 'rendered ')):
        return None
    if action == 'esc' or '=fill' in action or '=>' in action or action.endswith(('=key', '=select')):
        return None
    layout = row.get('layout', {})
    # The initial project, navigation destinations, dialogs and menus are reviewable.
    # Do not screenshot every click just because a dialog remains open.
    if action != '-' and not (
        action.startswith(('[data-workspace=', '[data-stab=', '[data-ctab=', '[data-face=',
                           '#createStepNav ', '.rooms63 ', '#btnMode', '#lblStickerModeBtn',
                           '#studioKitView', '#studioBox', '#btnOpen', '#btnMenu'))
        or action.endswith('=right') or row.get('opened')
    ):
        return None
    return hashlib.sha256(json.dumps(layout, sort_keys=True).encode()).hexdigest()[:20]


class Capture:
    """One worker owns each size. Fixed shares cannot race or starve the phone."""
    def __init__(self, root, size, limit):
        self.root = Path(root)
        self.folder = self.root / ('%dx%d' % size)
        self.limit = 0
        if size in PRIORITY:
            share, remainder = divmod(limit, len(PRIORITY))
            self.limit = share + int(PRIORITY.index(size) < remainder)
        self.index = self.folder / 'layouts.json'
        self.layouts = json.loads(self.index.read_text('utf8')) if self.index.exists() else {}
        self.previous = None

    def step(self, page, row):
        layout = row.get('layout', {})
        overlay = layout.get('overlay')
        row_opened = overlay and overlay != self.previous
        self.previous = overlay
        failed = 'failure' in row
        if not failed:
            if not self.limit:
                return
            key = layout_key(dict(row, opened=row_opened))
            if not key or key in self.layouts or len(self.layouts) >= self.limit:
                return
        try:
            data = page.screenshot(type='jpeg', quality=86, timeout=10000)
            digest = hashlib.sha256(data).hexdigest()[:20] + '.jpg'
            image = self.folder / digest
            thumb = self.root / 'thumbs' / digest
            if not image.exists():
                image.write_bytes(data)
            if not thumb.exists():
                with Image.open(io.BytesIO(data)) as preview:
                    preview.thumbnail((320, 210))
                    preview.save(thumb, quality=78)
            row['image'] = image.relative_to(self.root).as_posix()
            row['capture'] = 'failure' if failed else 'layout'
            if not failed:
                self.layouts[key] = row['image']
                temp = self.index.with_suffix('.tmp')
                temp.write_text(json.dumps(self.layouts), 'utf8')
                temp.replace(self.index)
        except Exception as exc:
            # A closed page, codec error or timeout must never change a test result.
            row['capture_error'] = str(exc)[:600]
