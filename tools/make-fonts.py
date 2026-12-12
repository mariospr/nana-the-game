#!/usr/bin/env python3
"""Makes the fonts for the languages the game's own fonts can't write.

The game's pixel fonts (Silkscreen, VT323) only have Latin letters, so other
scripts use clean fonts:
- Chinese, Japanese and Korean: Noto Sans CJK, in its variant for each language;
- Persian and Arabic: Vazirmatn;
- Hebrew: Noto Sans Hebrew.
All are under the SIL Open Font License, with no Reserved Font Names, so
they may be cut down and bundled; their licences travel with them.

The full fonts are large; this keeps only the characters the game's texts
use (with everything needed to join and shape them), so run it again after
changing those texts (tests/i18n.test.ts says so if you forget).

    python3 tools/make-fonts.py      # needs fontTools and brotli

Writes src/fonts/: the fonts, font-chars.ts (what each covers) and licences.
"""
import hashlib
import io
import json
import re
import urllib.request
import zipfile
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src' / 'fonts'

NOTO_CJK = 'https://github.com/notofonts/noto-cjk/raw/Sans2.004'

# Where each font comes from: a font file or a release archive, pinned by its checksum.
SOURCES = {
    'noto-sc-400': (f'{NOTO_CJK}/Sans/SubsetOTF/SC/NotoSansSC-Regular.otf', 'faa6c9df652116dde789d351359f3d7e5d2285a2b2a1f04a2d7244df706d5ea9'),
    'noto-sc-700': (f'{NOTO_CJK}/Sans/SubsetOTF/SC/NotoSansSC-Bold.otf', 'c6cb5a93abaa9edc8ee7463b7ebb7f42d618d40e6ed2f7a5371c97b0b64767c0'),
    'noto-jp-400': (f'{NOTO_CJK}/Sans/SubsetOTF/JP/NotoSansJP-Regular.otf', 'dff723ba59d57d136764a04b9b2d03205544f7cd785a711442d6d2d085ac5073'),
    'noto-jp-700': (f'{NOTO_CJK}/Sans/SubsetOTF/JP/NotoSansJP-Bold.otf', '1b0edfb500b73a4fa8a4fcaae1bbbd403994e08e73e3e0da37e70d3853f42c5f'),
    'noto-kr-400': (f'{NOTO_CJK}/Sans/SubsetOTF/KR/NotoSansKR-Regular.otf', '69975a0ac8472717870aefeab0a4d52739308d90856b9955313b2ad5e0148d68'),
    'noto-kr-700': (f'{NOTO_CJK}/Sans/SubsetOTF/KR/NotoSansKR-Bold.otf', '5a6ceb287ed2fc6cfc6213144ebea68cbd94b20fc9eb873d8486493bf02d9bda'),
    'noto-cjk-licence': (f'{NOTO_CJK}/LICENSE', '6a73f9541c2de74158c0e7cf6b0a58ef774f5a780bf191f2d7ec9cc53efe2bf2'),
    'vazirmatn': (
        'https://github.com/rastikerdar/vazirmatn/releases/download/v33.003/vazirmatn-v33.003.zip',
        '0a9afd41967e6f57096a56a181a23f81a2b999b62f1f2a4e4b26736580854fdb',
    ),
    'noto-hebrew': (
        'https://github.com/notofonts/hebrew/releases/download/NotoSansHebrew-v3.001/NotoSansHebrew-v3.001.zip',
        'df0a71814b4e63644cf40fcc4529111b61266b7a2dafbe95068b29a7520cc3cb',
    ),
}

# Each font to make: (file name, source, font file in the archive or None,
# languages whose texts it must cover).
FONTS = [
    ('nana-cjk-zh-400', 'noto-sc-400', None, ['zh']),
    ('nana-cjk-zh-700', 'noto-sc-700', None, ['zh']),
    ('nana-cjk-ja-400', 'noto-jp-400', None, ['ja']),
    ('nana-cjk-ja-700', 'noto-jp-700', None, ['ja']),
    ('nana-cjk-ko-400', 'noto-kr-400', None, ['ko']),
    ('nana-cjk-ko-700', 'noto-kr-700', None, ['ko']),
    ('nana-arabic-400', 'vazirmatn', 'fonts/ttf/Vazirmatn-Regular.ttf', ['fa', 'ar']),
    ('nana-arabic-700', 'vazirmatn', 'fonts/ttf/Vazirmatn-Bold.ttf', ['fa', 'ar']),
    ('nana-hebrew-400', 'noto-hebrew', 'NotoSansHebrew/unhinted/ttf/NotoSansHebrew-Regular.ttf', ['he']),
    ('nana-hebrew-700', 'noto-hebrew', 'NotoSansHebrew/unhinted/ttf/NotoSansHebrew-Bold.ttf', ['he']),
]

# The licences to ship: (source, file in the archive or None, name in src/fonts,
# copyright notice to put first when the licence file has none).
LICENCES = [
    ('noto-cjk-licence', None, 'LICENSE-noto-sans-cjk.txt', 'Noto Sans CJK: © 2014-2021 Adobe (http://www.adobe.com/).\n\n'),
    ('vazirmatn', 'OFL.txt', 'LICENSE-vazirmatn.txt', ''),
    ('noto-hebrew', 'OFL.txt', 'LICENSE-noto-sans-hebrew.txt', ''),
]

# Each language's own name, shown in the language picker whatever the game's language.
NAMES = {'zh': '中文', 'ja': '日本語', 'ko': '한국어', 'fa': 'فارسی', 'ar': 'العربية', 'he': 'עברית'}


def foreign(ch):
    """Characters the Latin pixel fonts lack: Hebrew, Arabic, CJK, kana, Hangul, full-width forms, and the
    zero-width joiners Persian needs."""
    o = ord(ch)
    return 0x0590 <= o <= 0x08FF or 0x200C <= o <= 0x200F or 0xFB1D <= o <= 0xFEFF or o >= 0x2E80


def texts(lang):
    out = ''
    for path in (ROOT / 'src/locales' / f'{lang}.ts', ROOT / 'src/levels' / f'{lang}.ts'):
        # Only what is inside string literals, not comments.
        for m in re.finditer(r"'((?:\\.|[^'\\])*)'|\"((?:\\.|[^\"\\])*)\"", path.read_text()):
            out += m.group(1) or m.group(2) or ''
    return out


def fetch(source):
    """A source's bytes, downloaded once into build/ and checked."""
    url, sha = SOURCES[source]
    cache = ROOT / 'build' / 'fonts' / f'{source}-{url.rsplit("/", 1)[1]}'
    if not cache.exists():
        cache.parent.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(url) as r:
            cache.write_bytes(r.read())
    data = cache.read_bytes()
    if hashlib.sha256(data).hexdigest() != sha:
        raise SystemExit(f'{cache} does not match the expected checksum: delete it and try again')
    return data


def member(source, name):
    data = fetch(source)
    return data if name is None else zipfile.ZipFile(io.BytesIO(data)).read(name)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    covered = {}
    for out, source, name, langs in FONTS:
        chars = sorted(set(ch for lang in langs for ch in texts(lang) + NAMES[lang] if foreign(ch)))
        # Keep the original timestamp, so the same texts always give the same file.
        font = TTFont(io.BytesIO(member(source, name)), recalcTimestamp=False)
        cmap = font.getBestCmap()
        missing = [ch for ch in chars if ord(ch) not in cmap and not 0x200C <= ord(ch) <= 0x200F]
        if missing:
            raise SystemExit(f'{out}: the font has no {"".join(missing)}')
        opts = subset.Options()
        opts.flavor = 'woff2'
        opts.layout_features = ['*']  # Keep every shaping rule: Arabic letters must join.
        opts.name_IDs = ['*']
        opts.notdef_outline = True
        opts.hinting = False
        s = subset.Subsetter(opts)
        s.populate(unicodes=[ord(ch) for ch in chars])
        s.subset(font)
        font.flavor = 'woff2'
        path = OUT / f'{out}.woff2'
        font.save(path)
        for lang in langs:
            covered[lang] = ''.join(sorted(set(covered.get(lang, '')) | set(chars)))
        print(f'{path.relative_to(ROOT)}: {len(chars)} characters, {path.stat().st_size} bytes')
    (OUT / 'font-chars.ts').write_text(
        '// Generated by tools/make-fonts.py: the characters the fonts have, by language.\n'
        f'export const FONT_CHARS: Record<string, string> = {json.dumps(covered, ensure_ascii=False, indent=2)};\n'
    )
    for source, name, file, notice in LICENCES:
        (OUT / file).write_text(notice + member(source, name).decode())


if __name__ == '__main__':
    main()
