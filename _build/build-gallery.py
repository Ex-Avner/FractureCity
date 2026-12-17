#!/usr/bin/env python3
"""Library Arcade catalogue.

Reads apps/library-arcade/wings.json (curation) and every listed app's
fracture.app.json (facts), and writes apps/library-arcade/catalogue.json.
The gallery page reads only catalogue.json, so a new cabinet is one slug
added to wings.json and one rerun of this script.

Also cuts the Stacks excerpts from the book. Only the paragraphs named in
wings.json leave the repo; the full text stays in apps/works.

    python3 _build/build-gallery.py
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAL = os.path.join(ROOT, 'apps', 'library-arcade')
APPS = os.path.join(ROOT, 'apps')


def load(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def first_sentences(text, limit=220):
    text = re.sub(r'\s+', ' ', text or '').strip()
    if len(text) <= limit:
        return text
    cut = text[:limit]
    end = max(cut.rfind('. '), cut.rfind('! '), cut.rfind('? '))
    return cut[:end + 1] if end > 60 else cut.rsplit(' ', 1)[0] + '…'


def app_card(slug, problems):
    mf = os.path.join(APPS, slug, 'fracture.app.json')
    if not os.path.isfile(mf):
        problems.append(f'{slug}: no fracture.app.json')
        return None
    m = load(mf)
    entry = m.get('entry', 'index.html')
    if not os.path.exists(os.path.join(APPS, slug, entry)):
        problems.append(f'{slug}: entry {entry} missing')
    icon = m.get('icon')
    if icon and not os.path.isfile(os.path.join(APPS, slug, icon)):
        icon = None
    return {
        'slug': slug,
        'name': m.get('name', slug),
        'version': m.get('version', ''),
        'blurb': first_sentences(m.get('description', '')),
        'href': f'/apps/{slug}/{entry}',
        'icon': f'/apps/{slug}/{icon}' if icon else None,
        'tags': [t for t in m.get('tags', []) if t not in ('present-palm', 'common-ground')][:4],
    }


def served_slugs():
    src = open(os.path.join(ROOT, 'server', 'server.cjs'), encoding='utf-8').read()
    m = re.search(r"\^apps\\/\(([a-z0-9|-]+)\)", src)
    return set(m.group(1).split('|')) if m else set()


def main():
    w = load(os.path.join(GAL, 'wings.json'))
    problems = []
    served = served_slugs()
    out = {'wings': [], 'headline': None, 'book': None}

    h = w['headline']
    card = app_card(h['slug'], problems)
    if card:
        card.update(href=h['href'], label=h['label'], join_href=h['join_href'], join_label=h['join_label'])
        card['blurb'] = first_sentences(load(os.path.join(APPS, h['slug'], 'fracture.app.json'))['description'], 320)
    out['headline'] = card

    college = None
    cpath = os.path.join(APPS, 'fracture-city-game', 'college-content.js')
    if os.path.isfile(cpath):
        src = open(cpath, encoding='utf-8').read()
        m = re.search(r'const c=(\{.*\});if\(typeof module', src, re.S)
        if m:
            college = json.loads(m.group(1))

    for wing in w['wings']:
        cards = []
        for slug in wing.get('items', []):
            c = app_card(slug, problems)
            if c:
                if served and slug not in served:
                    problems.append(f'{slug}: not in the server /apps/ allowlist, cabinet will 404 online')
                cards.append(c)
        entry = {k: v for k, v in wing.items() if k != 'items'}
        entry['cards'] = cards
        if wing['id'] == 'school':
            courses = []
            for c in wing.get('courses', []):
                c = dict(c)
                if c['id'] == 'thinking-101' and college:
                    c.setdefault('title', college['title'])
                    c['text'] = college.get('workload', '')
                    c['units'] = [u['title'] for u in college.get('units', [])]
                courses.append(c)
            entry['courses'] = courses
        out['wings'].append(entry)

    b = w['book']
    book = load(os.path.join(ROOT, b['source']))
    chapters = {c['index']: c for c in book['chapters']}
    ex = []
    for e in b['excerpts']:
        c = chapters.get(e['chapter'])
        if not c:
            problems.append(f"book: no chapter {e['chapter']}")
            continue
        paras = c['paragraphs'][:e['paragraphs']]
        ex.append({'chapter': c['index'], 'title': c['title'], 'subtitle': c.get('subtitle', ''),
                   'note': e.get('note', ''), 'paragraphs': paras,
                   'complete': len(paras) == len(c['paragraphs'])})
    words = sum(len(p.split()) for c in book['chapters'] for p in c['paragraphs'])
    shown = sum(len(p.split()) for e in ex for p in e['paragraphs'])
    out['book'] = {'title': book['title'], 'subtitle': book.get('subtitle', ''), 'author': book.get('author', ''),
                   'chapters': [c['title'].title() for c in book['chapters']],
                   'buy_url': b.get('buy_url', ''), 'buy_label': b.get('buy_label', ''), 'excerpts': ex,
                   'share': f'{shown:,} of {words:,} words'}
    out['offline'] = [app_card(s, problems) for s in w.get('offline', [])]
    sea = w.get('seasonal')
    if sea:
        c = app_card(sea['slug'], problems)
        if c:
            c.update({k: v for k, v in sea.items() if k != 'slug'})
            c['blurb'] = first_sentences(load(os.path.join(APPS, sea['slug'], 'fracture.app.json'))['description'], 320)
        out['seasonal'] = c

    with open(os.path.join(GAL, 'catalogue.json'), 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    n = sum(len(x['cards']) for x in out['wings'])
    print(f'  catalogue  {n} cabinets in {len(out["wings"])} wings, excerpts {out["book"]["share"]}')
    for p in problems:
        print('  !', p)
    if not b.get('buy_url'):
        print('  ! book.buy_url is empty in wings.json, the buy button stays hidden')


if __name__ == '__main__':
    main()
