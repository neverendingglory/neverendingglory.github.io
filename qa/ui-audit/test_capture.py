"""Browser-free checks for the comprehensive audit and sparse reports."""
import csv
import io
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import Mock, patch

from PIL import Image

import report
import sweep
from capture import Capture, DEFAULT_LIMIT, PRIORITY


class CaptureTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        (self.root / 'thumbs').mkdir()
        for size in sweep.SIZES:
            (self.root / ('%dx%d' % size)).mkdir()
        buf = io.BytesIO()
        Image.new('RGB', (4, 4)).save(buf, 'JPEG')
        self.page = Mock()
        self.page.screenshot.return_value = buf.getvalue()

    def test_global_budget_and_resume(self):
        self.assertEqual(DEFAULT_LIMIT, 200)
        for limit in (0, 1, 7, DEFAULT_LIMIT):
            shares = [Capture(self.root, s, limit).limit for s in sweep.SIZES]
            self.assertEqual(sum(shares), limit)
            self.assertTrue(all(s in PRIORITY or not n for s, n in zip(sweep.SIZES, shares)))
        for size in sweep.SIZES:
            policy = Capture(self.root, size, 4)
            policy.start_route('first')
            for i in (0, 0, 1, 2):
                policy.step(self.page, dict(action='-', layout={'step': i}))
            resumed = Capture(self.root, size, 4)
            resumed.start_route('other')
            resumed.step(self.page, dict(action='-', layout={'step': 0}))
            resumed.step(self.page, dict(action='-', layout={'step': 3}))
        self.assertEqual(self.page.screenshot.call_count, 4)

    def test_interactions_and_failed_assertion(self):
        policy = Capture(self.root, PRIORITY[0], 2)
        for action in ('~#menu', '#field=fill', '#count=key', 'visible #title', '#x=select', 'esc'):
            policy.step(self.page, dict(action=action))
        self.page.screenshot.assert_not_called()
        policy.step(self.page, dict(action='-', layout={'step': 1}))
        failed = dict(action='visible #missing', failure='not found')
        policy.step(self.page, failed)
        self.assertEqual(self.page.screenshot.call_count, 2)
        self.assertEqual(failed['capture'], 'failure')
        self.assertTrue((self.root / failed['image']).exists())

    def test_failure_only_and_report(self):
        policy = Capture(self.root, (768, 1024), 0)
        rows = [dict(action='-'), dict(action='startup', failure='timeout')]
        for row in rows:
            policy.step(self.page, row)
        self.page.screenshot.assert_called_once()
        size = self.root / '768x1024'
        (size / 'sample').mkdir()
        sweep.save(size / 'progress.json', {'sample': {}})
        sweep.save(size / 'sample/trace.json', dict(browser='mock', rows=rows, errors=[]))
        with patch.object(report, 'OUT', self.root), redirect_stdout(io.StringIO()):
            report.build()
        with (self.root / 'failures.csv').open(encoding='utf-8-sig') as f:
            self.assertEqual(next(csv.DictReader(f))['failure_image'], rows[1]['image'])
        self.assertIn(rows[1]['image'], (self.root / 'index.html').read_text('utf8'))

    def test_capture_error_preserves_assertion(self):
        policy = Capture(self.root, PRIORITY[1], 2)
        self.page.screenshot.side_effect = RuntimeError('page closed')
        for row in [dict(action='-'), dict(action='visible #x', failure='missing')]:
            original = row.copy()
            policy.step(self.page, row)
            self.assertEqual(row.pop('capture_error'), 'page closed')
            self.assertEqual(row, original)


if __name__ == '__main__':
    unittest.main()
