"""Visual checkpoints for the comprehensive sweep. No browser is needed to plan them."""
import hashlib
import io
import json
import time
from pathlib import Path

from PIL import Image

PRIORITY = ((1920, 1080), (390, 844))
DEFAULT_LIMIT = 200


def checkpoint(path, data):
    temp = path.with_suffix('.tmp')
    temp.write_text(json.dumps(data, ensure_ascii=False), 'utf8')
    # File sync clients can briefly lock the destination on Windows.
    for delay in (0.05, 0.15, 0.4):
        try:
            return temp.replace(path)
        except PermissionError:
            time.sleep(delay)
    temp.replace(path)


def layout_key(row, opened):
    """Identify a destination, ignoring edits, scroll offsets and transient controls."""
    action = row['action']
    if action.startswith(('~', '?', '@', 'fixture ', 'visible ', 'value ', 'focus ', 'rendered ')):
        return None
    if action == 'esc' or '=fill' in action or '=>' in action or action.endswith(('=key', '=select')):
        return None
    layout = row.get('layout', {})
    if action.startswith('reveal '):
        layout = dict(layout, section=action[7:])
    # The initial project, navigation destinations, dialogs and menus are reviewable.
    # Do not screenshot every click just because a dialog remains open.
    if action != '-' and not (
        action.startswith(('open seal editor', 'reveal ', '#backingStudio [data-face=', '[data-workspace=', '[data-stab=', '[data-ctab=', '[data-face=',
                           '#createStepNav ', '.rooms63 ', '#btnMode', '#lblStickerModeBtn',
                           '#studioKitView', '#studioBox', '#btnOpen', '#btnMenu'))
        or action.endswith('=right') or opened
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
        self.start_route('')

    def start_route(self, name):
        self.route = name
        self.previous = None
        self.visited = set()

    def step(self, page, row):
        layout = row.get('layout', {})
        overlay = layout.get('overlay')
        row_opened = overlay and overlay != self.previous
        self.previous = overlay
        failed = 'failure' in row
        if not failed:
            if not self.limit:
                return
            key = layout_key(row, row_opened)
            if not key or key in self.visited:
                return
            # Retrying a route may refresh its own slot, never another route's.
            if key in self.layouts:
                if self.layouts[key] != self.route:
                    return
            elif len(self.layouts) >= self.limit:
                return
            self.visited.add(key)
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
                self.layouts[key] = self.route
                checkpoint(self.index, self.layouts)
        except Exception as exc:
            # A closed page, codec error or timeout must never change a test result.
            row['capture_error'] = str(exc)[:600]
