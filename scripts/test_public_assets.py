"""Regression checks for portable public artwork."""
import io
import unittest
from unittest.mock import patch

import verify_public_assets as assets
from package_release import allowed


class PublicAssetTests(unittest.TestCase):
    def test_inventory_covers_all_public_artwork_and_release(self):
        names = {line.split('  ', 1)[1] for line in assets.MANIFEST.read_text().splitlines()}
        actual = {path.relative_to(assets.PUBLIC).as_posix()
                  for path in assets.PUBLIC.rglob('*')
                  if path.suffix.lower() in {'.png', '.jpg', '.jpeg', '.ico', '.svg', '.webp', '.gif', '.avif'}}
        self.assertEqual(names, actual)
        self.assertEqual(list(assets.verify()), [])
        for name in names:
            self.assertTrue(allowed((assets.PUBLIC / name).relative_to(assets.ROOT)), name)

    def test_html_fallback_is_rejected_even_on_http_success(self):
        with patch.object(assets, 'urlopen', return_value=io.BytesIO(b'<html>')):
            self.assertIn('Unexpected HTTP content', next(assets.verify('http://localhost')))

    def test_missing_seed_entries_are_reported(self):
        with patch.object(assets, 'MANIFEST') as manifest:
            manifest.read_text.return_value = ''
            self.assertIn('Missing from manifest', next(assets.verify()))
