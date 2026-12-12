"""Check the public image snapshot locally and optionally through Nginx."""
import argparse
import hashlib
import re
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'web/public'
MANIFEST = ROOT / 'scripts/public-assets.sha256'
MIGRATIONS = ROOT / 'api/src/main/resources/db/migration'


def verify(origin=None):
    expected = {}
    for line in MANIFEST.read_text().splitlines():
        digest, name = line.split('  ', 1)
        expected[name] = digest
    seed = next(MIGRATIONS.glob('V5__*.sql')).read_text()
    paths = set(re.findall(r"'/(images/(?:armas|marcas)/[^']+)'", seed))
    if not paths:
        yield 'No public image references found in V5'
    for name in sorted(paths - expected.keys()):
        yield f'Missing from manifest: {name}'
    for name, digest in expected.items():
        try:
            path = PUBLIC / name
            if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != digest:
                yield f'Missing or changed file: {name}'
                continue
            if origin:
                with urlopen(f"{origin.rstrip('/')}/{name}", timeout=10) as response:
                    data = response.read(path.stat().st_size + 1)
                if hashlib.sha256(data).hexdigest() != digest:
                    yield f'Unexpected HTTP content: {name}'
        except OSError as error:
            yield f'{name}: {error}'


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--origin', help='Local storefront URL, e.g. http://localhost')
    failures = list(verify(parser.parse_args().origin))
    if failures:
        raise SystemExit('\n'.join(failures))
    print(f'Checked {len(MANIFEST.read_text().splitlines())} public images and V5 references.')
