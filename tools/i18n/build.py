"""Validate all translations before writing any of the 333 browser bundles.

Python 3.10+, standard library only. Run from any directory.
"""
import argparse
import collections
import html
import json
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
LANGS = ['zh-TW', 'en', 'es', 'ru', 'ja', 'ko', 'fr', 'de', 'pt']
TOKEN = re.compile(r'(\[\[(?:/?T\d+|C\d+|I\d+|B\d+)\]\])')
VARIABLE = re.compile(r'\{\{\s*\w+\s*\}\}|\{[A-Za-z_]\w*\}')
URL = re.compile(r'https?://(?:\{\{[^}]+\}\}|[^\s<>"\]\)（）。，；！？、：])+')


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def count(pattern, text):
    values = pattern.findall(text)
    if pattern.pattern.startswith('https?'):
        values = [x.rstrip('.,;:!?，。；：！？') for x in values]
        values = [x for x in values if x not in {'http://', 'https://'}]
    return collections.Counter(re.sub(r'\s+', '', x) for x in values)


def validate(source, target, label):
    if not isinstance(target, str) or not target.strip():
        raise ValueError(f'{label}: empty translation')
    for pattern in [TOKEN, VARIABLE, re.compile(r'<[^>]+>'),
                    URL,
                    re.compile(r'[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}')]:
        if count(pattern, source) != count(pattern, target):
            raise ValueError(f'{label}: changed structural token, variable, link or markup')
    if re.search(r'ZXPT\s*\d+|ZXQ\s*\d+|__BLK_\d+__|__ATTR_\d+__', target):
        raise ValueError(f'{label}: unresolved translation marker')


def exact_keys(source, target, label):
    missing = set(source) - set(target)
    extra = set(target) - set(source)
    if missing or extra:
        raise ValueError(f'{label}: {len(missing)} missing, {len(extra)} extra keys; '
                         f'examples: {sorted(missing)[:5]}, {sorted(extra)[:5]}')
    for key, original in source.items():
        validate(original, target[key], f'{label}/{key}')


def reconstruct(entry, translations):
    result = entry['template']
    for block, info in entry['blocks'].items():
        parts = TOKEN.split(translations[info['src']])
        result = result.replace(block, ''.join(
            info['tokens'].get(part, html.escape(part, quote=False)) for part in parts))
    for key, original in entry.get('attrs', {}).items():
        result = result.replace(key, html.escape(translations[original], quote=True))
    for pattern in [r'src="([^"]+)"', r'href="([^"]+)"', r'<pre[\s\S]*?</pre>']:
        if re.findall(pattern, entry['orig']) != re.findall(pattern, result):
            raise ValueError('Rich HTML changed images, links or preformatted code')
    if count(VARIABLE, entry['orig']) != count(VARIABLE, result):
        raise ValueError('Rich HTML changed a runtime variable')
    return result


def bundles(languages=LANGS):
    ui = {**read(HERE/'source/ui_zh.json'), **read(HERE/'source/shell_zh.json')}
    units = read(HERE/'source/all_units.json')
    needed = read(HERE/'source/guide_needed.json')
    rich = read(HERE/'source/rich_templates.json')
    pages = {p.stem for p in (ROOT/'guides').glob('*.html')}
    if set(needed) != pages or len(pages) != 36:
        raise ValueError('Guide source manifest does not match the 36 HTML pages')
    output = {}
    for lang in languages:
        translated = read(HERE/'translations'/f'{lang}.json')
        exact_keys(ui, translated['ui'], f'{lang}/ui')
        exact_keys(units, translated['units'], f'{lang}/units')
        strings = {original: translated['units'][key] for key, original in units.items()}
        output[Path('assets/i18n/ui')/f'{lang}.js'] = (
            'window.PGI18N && window.PGI18N.registerUI('
            f'{json.dumps(lang)}, {json.dumps(translated["ui"], ensure_ascii=False)});\n')
        for stem, required in needed.items():
            dictionary = {s: strings[s] for s in required if not TOKEN.search(s)}
            for entry in rich.get(stem, []):
                dictionary[entry['orig']] = reconstruct(entry, strings)
            output[Path('assets/i18n/guides')/stem/f'{lang}.js'] = (
                'window.PGI18N && window.PGI18N.registerGuide('
                f'{json.dumps(stem)}, {json.dumps(lang)}, '
                f'{json.dumps(dictionary, ensure_ascii=False)});\n')
    return output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='verify committed bundles without writing')
    parser.add_argument('--lang', action='append', choices=LANGS, help='preview a single language; release checks always omit this option')
    args = parser.parse_args()
    selected = args.lang or LANGS
    output = bundles(selected)  # Fail before writing if any selected language or guide is incomplete.
    for relative, contents in output.items():
        target = ROOT/relative
        if args.check:
            if not target.exists() or target.read_text(encoding='utf-8') != contents:
                raise ValueError(f'Bundle is missing or stale: {relative}')
        else:
            target.parent.mkdir(parents=True, exist_ok=True)
            temporary = target.with_suffix('.writing')
            temporary.write_text(contents, encoding='utf-8', newline='\n')
            temporary.replace(target)
    print(f'PASS: {len(output)} bundles, 36 guides × {len(selected)} translations, complete keys and intact links/code.')


if __name__ == '__main__':
    main()
