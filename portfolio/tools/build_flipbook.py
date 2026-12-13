#!/usr/bin/env python3
"""Build the portfolio flipbook from a PDF.

    python3 tools/build_flipbook.py "MoJ Portfolio 2026 - Letter v6 (no CV).pdf"

What it does (everything the viewer needs comes from the PDF):
  1. renders every page to WebP in three sizes: pages/<version>/md (book),
     lg (zoom) and th (contents thumbnails);
  2. hides the phone number (a "+1 ..." line) on any page, unless --keep-phone;
  3. reads the CONTENTS page and finds the first page of each project;
  4. writes portfolio.json (page count, page size, version, chapters);
  5. deletes the previous version's images.

The viewer (index.html) reads portfolio.json, so a new PDF with more or fewer
pages, or new projects, needs no change to the page itself.
Names in chapter-names.json replace the names printed on the contents page.
Needs: poppler-utils (pdftoppm, pdftotext, pdfinfo) and Pillow with WebP.
"""
import argparse, datetime, json, os, re, shutil, subprocess, sys, tempfile
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # the portfolio/ folder


def run(*a):
    return subprocess.run(a, check=True, capture_output=True, text=True).stdout


def page_text(pdf, p, layout=True):
    args = ['pdftotext', '-f', str(p), '-l', str(p)] + (['-layout'] if layout else []) + [pdf, '-']
    return subprocess.run(args, capture_output=True, text=True).stdout


def squash(s):
    return re.sub(r'[^A-Z0-9]', '', s.upper())


def title_case(s):
    small = {'of', 'the', 'and', 'in', 'a', 'an', 'to', 'for', 'on'}
    words = s.lower().split()
    return ' '.join(w if (i and w in small) else w[:1].upper() + w[1:] for i, w in enumerate(words))


def find_chapters(pdf, n, names):
    contents_page = next((p for p in range(1, min(n, 8) + 1)
                          if 'CONTENTS' in squash(page_text(pdf, p)[:300])), None)
    if not contents_page:
        print('! no CONTENTS page found; chapters left empty')
        return [], None
    lines = [l.rstrip() for l in page_text(pdf, contents_page).splitlines()]
    entries = []
    for i, l in enumerate(lines):
        m = re.match(r'^\s*(\d\d|0X)\s{1,}(.+?)(?:\s{2,}(.+))?$', l)
        if not m:
            continue
        num, title, meta = m.group(1), m.group(2).strip(), (m.group(3) or '').strip()
        sub = next((x.strip() for x in lines[i + 1:i + 3] if x.strip()), '')
        meta = re.sub(r'(?<=[A-Z]) (?=[A-Z]\b)', '', meta)  # "UNIVERSIT Y" -> "UNIVERSITY"
        meta = ' · '.join(title_case(x.strip()) for x in meta.split('·')) if meta else ''
        meta = meta.replace('Di Milano', 'di Milano')
        entries.append([num, title, sub.split(' · ')[0] if sub else '', meta])
    chapters, start = [], contents_page + 1
    for num, title, sub, meta in entries:
        key = squash(title)
        found = None
        for p in range(start, n + 1):
            head = page_text(pdf, p).splitlines()[:14]
            words = set(re.findall(r'\b(?:\d\d|0X)\b', ' '.join(head)))
            if key in squash(' '.join(head)) and (num in words or num == '0X'):
                found = p
                break
        if not found:
            print(f'! could not find the first page of {num} {title}; skipped')
            continue
        name = names.get(title.upper(), title_case(title))
        chapters.append([found, num, name, sub, meta])
        start = found + 1
    return chapters, contents_page


def hide_phone(img, pdf, p, scale):
    """Paint over a '+1 ...' phone line, with the colour just left of it."""
    xml = subprocess.run(['pdftotext', '-f', str(p), '-l', str(p), '-bbox', pdf, '-'],
                         capture_output=True, text=True).stdout
    words = re.findall(r'xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<', xml)
    hit = False
    for i, (x0, y0, x1, y1, w) in enumerate(words):
        if not re.fullmatch(r'\+\d{1,3}', w):
            continue
        line = [v for v in words[i:i + 6] if abs(float(v[1]) - float(y0)) < 1]
        if len(line) < 3 or not all(re.fullmatch(r'[\d()\-.]+', v[4]) for v in line[1:]):
            continue
        X0, Y0 = float(x0) * scale - 4, float(y0) * scale + 3
        X1, Y1 = max(float(v[2]) for v in line) * scale + 6, float(y1) * scale + 1
        bg = img.getpixel((max(0, int(X0) - 3), int((Y0 + Y1) / 2)))
        ImageDraw.Draw(img).rectangle([X0, Y0, X1, Y1], fill=bg)
        hit = True
    return hit


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('pdf')
    ap.add_argument('--keep-phone', action='store_true')
    ap.add_argument('--pdf-link', default='', help='file name of a PDF to offer for download (optional)')
    a = ap.parse_args()

    info = run('pdfinfo', a.pdf)
    n = int(re.search(r'Pages:\s+(\d+)', info).group(1))
    w, h = map(float, re.search(r'Page size:\s+([\d.]+) x ([\d.]+)', info).groups())
    version = 'v' + datetime.datetime.now().strftime('%Y%m%d-%H%M')
    out = os.path.join(HERE, 'pages', version)
    for d in ('md', 'lg', 'th'):
        os.makedirs(os.path.join(out, d), exist_ok=True)

    names_file = os.path.join(HERE, 'chapter-names.json')
    names = {k.upper(): v for k, v in json.load(open(names_file)).items()} if os.path.exists(names_file) else {}

    LG = 2600
    with tempfile.TemporaryDirectory() as tmp:
        print(f'rendering {n} pages ...')
        subprocess.run(['pdftoppm', '-scale-to-x', str(LG), '-scale-to-y', '-1', '-png', a.pdf, f'{tmp}/p'], check=True,
                       stderr=subprocess.DEVNULL)
        files = sorted(f for f in os.listdir(tmp) if f.endswith('.png'))
        for i, f in enumerate(files, 1):
            img = Image.open(os.path.join(tmp, f)).convert('RGB')
            if not a.keep_phone and hide_phone(img, a.pdf, i, LG / w):
                print(f'  phone number hidden on page {i}')
            img.save(f'{out}/lg/{i:02d}.webp', quality=80, method=4)
            img.resize((1600, round(1600 * img.height / img.width)), Image.LANCZOS).save(f'{out}/md/{i:02d}.webp', quality=82, method=5)
            img.resize((320, round(320 * img.height / img.width)), Image.LANCZOS).save(f'{out}/th/{i:02d}.webp', quality=72)

    chapters, contents = find_chapters(a.pdf, n, names)
    if n > 1 and contents:
        chapters = [[2, '', 'About', 'Profile, interests and skills', ''], [contents, '', 'Contents', '', '']] + chapters \
            if contents > 2 else [[contents, '', 'Contents', '', '']] + chapters
    data = {'version': version, 'pages': n, 'width': w, 'height': h,
            'source': os.path.basename(a.pdf), 'pdf': a.pdf_link, 'chapters': chapters}
    json.dump(data, open(os.path.join(HERE, 'portfolio.json'), 'w'), indent=1, ensure_ascii=False)
    for old in os.listdir(os.path.join(HERE, 'pages')):
        if old != version:
            shutil.rmtree(os.path.join(HERE, 'pages', old), ignore_errors=True)
    print(f'done: {n} pages, version {version}')
    for c in chapters:
        print(f'  p.{c[0]:>3}  {c[1]:>2}  {c[2]}')
    if n % 2:
        print('! the page count is odd: the back cover will sit on the right-hand side')


if __name__ == '__main__':
    main()
