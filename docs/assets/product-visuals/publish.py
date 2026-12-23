"""Publish reviewed GPT Image 2 figures; never re-create artwork from code.

PNG files are the reviewed originals. WebP files are compact web editions.
SVG files are accessible raster containers retained for existing links; they
are not editable vector drawings. This script makes no generation requests.
"""
from pathlib import Path
from html import escape
import argparse
import base64
import hashlib
import io
import json

from PIL import Image, ImageOps

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]


def svg_container(data, width, height, title, description):
    encoded = base64.b64encode(data).decode()
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
        f'viewBox="0 0 {width} {height}" role="img" aria-labelledby="title description">\n'
        f'<title id="title">{escape(title)}</title>\n'
        f'<desc id="description">{escape(description)} GPT Image 2 illustration.</desc>\n'
        f'<image width="{width}" height="{height}" href="data:image/webp;base64,{encoded}"/>\n'
        '</svg>\n'
    ).encode()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    catalog = json.loads((HERE / 'catalog.json').read_text())
    failures = []
    records = []

    def emit(path, content):
        if args.check:
            if not path.exists() or path.read_bytes() != content:
                failures.append(str(path.relative_to(ROOT)))
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(content)

    for item in catalog['figures']:
        original = ROOT / item['path']
        with Image.open(original) as image:
            image = image.convert('RGB')
            width, height = image.size
            output = io.BytesIO()
            image.save(output, format='WEBP', quality=93, method=6)
            data = output.getvalue()
            emit(original.with_suffix('.webp'), data)
            emit(original.with_suffix('.svg'), svg_container(data, width, height, item['title'], item['description']))
            if item['id'] in {'social', 'social-zh'}:
                suffix = '-zh' if item['language'] == 'zh' else ''
                social = ImageOps.fit(image, (1200, 630), Image.Resampling.LANCZOS)
                output = io.BytesIO()
                social.save(output, format='WEBP', quality=93, method=6)
                social_data = output.getvalue()
                emit(ROOT/f'website/public/media/og{suffix}.webp', social_data)
                emit(ROOT/f'website/public/brand/everworld-social{suffix}.svg', svg_container(social_data,1200,630,item['title'],item['description']))
        records.append({
            'id': item['id'], 'path': item['path'], 'model': catalog['model'],
            'kind': catalog['kind'], 'width': width, 'height': height,
            'sha256': hashlib.sha256(original.read_bytes()).hexdigest(),
            'prompt': item['prompt'], 'reviewed': True,
        })
    emit(HERE/'manifest.json', (json.dumps({'revision':catalog['revision'],'figures':records},ensure_ascii=False,indent=2)+'\n').encode())
    if failures:
        raise SystemExit('Stale figure exports: '+', '.join(failures))
    print(f'{"Checked" if args.check else "Published"} {len(records)} reviewed GPT Image 2 figures.')


if __name__ == '__main__':
    main()
