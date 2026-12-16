"""Build Gallery's local, lazy-loaded SVG export shards from the pinned upstream archive."""
import json
import runpy
import sys
import tarfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
helper = runpy.run_path(str(root.parent / 'WinUIonWeb/scripts/build-fluent-system-catalog.py'))
pin = helper['PIN']
validate = helper['validated_svg']
glyph_key = helper['glyph_key']
directory = root / 'src/gallery/samples/Iconography/fluent-svg'
directory.mkdir(parents=True, exist_ok=True)

def bucket(key):
    h = 2166136261
    for ch in key:
        h = ((h ^ ord(ch)) * 16777619) & 0xffffffff
    return h % 48

fonts = root.parent / 'WinUIonWeb/src/assets/FluentSystem/catalog.json'
catalog = json.loads(fonts.read_text('utf8'))
wanted = set()
for name, groups in catalog.items():
    for style, variants in groups.items():
        for size, value, locale, alternate in variants:
            if isinstance(value, int):
                wanted.add(f'ic_fluent_{name}_{size}_{alternate or style}' + ('_' + locale if locale else ''))

parts = [{} for _ in range(48)]
prefix = f'fluentui-system-icons-{pin}/assets/'
found = set()
omitted = []
with tarfile.open(sys.argv[1], 'r|gz') as tar:
    for item in tar:
        if not item.isfile() or not item.name.startswith(prefix) or not item.name.endswith('.svg'):
            continue
        rel = item.name.removeprefix(prefix)
        parent, _, name = rel.rpartition('/SVG/')
        if not parent or not name or '/' in name:
            continue
        stem = name[:-4]
        if '/' in parent:
            locale = parent.split('/', 1)[1].replace('/', '_')
            stem += '_' + locale
        if stem not in wanted or glyph_key(stem) is None or stem in found:
            continue
        with tar.extractfile(item) as stream:
            raw = stream.read()
        try:
            clean = validate(raw)
        except ValueError:
            omitted.append(rel)
            continue
        parts[bucket(stem)][stem] = clean
        found.add(stem)
for i, items in enumerate(parts):
    (directory / (f'{i:02d}.json')).write_text(json.dumps(items, separators=(',', ':'), ensure_ascii=False) + '\n', encoding='utf8')
print(f'{len(found)}/{len(wanted)} font recipes have a pinned upstream SVG; {len(omitted)} blocked by safe SVG validation.')
for item in omitted[:8]:
    print('Omitted:', item)
