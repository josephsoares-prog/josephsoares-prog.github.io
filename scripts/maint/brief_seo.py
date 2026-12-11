#!/usr/bin/env python3
"""Keep the Corridor Brief editions findable in search.

Usage:  python3 scripts/maint/brief_seo.py [repo_root] [--check]

What it does, every run (idempotent, stdlib only):
  1. Titles and descriptions. A brief published with a date-only title
     ("Corridor Brief — Monday, 7 December 2026 | Joseph Soares") gets a title
     led by its top story and a description short enough for Google (<=155
     characters). og:title, og:description, twitter:* and the JSON-LD
     description follow. Briefs already rewritten are left alone.
  2. Sitemap. Every brief edition on disk is listed in sitemap.xml, plus the
     full editions page. Missing entries are appended before </urlset>; the
     hand-curated rest of the file is not touched.
  3. Every-edition page. brief/editions.html lists every edition, newest first,
     grouped by month, so each brief is one click from the archive. The site
     chrome (head styles, nav, footer) is copied from brief/index.html at run
     time, so it follows any change made there.
  4. brief/index.html keeps a tab linking to brief/editions.html (re-added if
     the daily publisher's rewrite drops it).

Why: the daily publisher writes /brief/YYYY-MM-DD.html with a date-only title
and never touches sitemap.xml, and the archive page lists only the latest 7.
The workflow .github/workflows/brief-seo.yml runs this daily after the
publishing window. --check reports what would change and writes nothing.
"""
import os, re, sys, json, html, glob, datetime

BASE = 'https://josephsoares.com/'
DATE_ONLY = re.compile(r'^Corridor Brief\s*[—–-]\s*[A-Za-z]+day,\s*\d{1,2}\s+[A-Za-z]+\s+\d{4}(\s*\|\s*Joseph Soares)?$')
MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
          'August', 'September', 'October', 'November', 'December']
MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet',
        'août', 'septembre', 'octobre', 'novembre', 'décembre']
TITLE_LEAD_MAX = 56
TITLE_LEAD_HARD = 66
DESC_MAX = 155
SEPS = ['; ', ', ', ': ', ' — ', ' – ', ' as ', ' after ', ' amid ', ' while ', ' with ', ' and ', ' but ',
        ' in its ', ' for the first time']


def esc(s):
    return html.escape(s, quote=True)


def attr(tag, name):
    m = re.search(r'\b' + name + r'="([^"]*)"', tag)
    return html.unescape(m.group(1)) if m else ''


def headlines(page):
    """Headlines (English) in rank order."""
    out = []
    for block in re.findall(r'<article class="cb-item">(.*?)</article>', page, re.S):
        rm = re.search(r'<div class="cb-rank">\s*(\d+)\s*</div>', block)
        hm = re.search(r'<h2 class="cb-headline">\s*(<a[^>]*>)', block)
        if not hm:
            continue
        h = attr(hm.group(1), 'data-en').strip()
        if h:
            out.append((int(rm.group(1)) if rm else 999, h))
    out.sort(key=lambda x: x[0])
    return [h for _, h in out]


def clause(s, limit):
    s = re.sub(r'\s+', ' ', s).strip()
    if len(s) <= limit:
        return s
    head = s[:limit + 1]
    best = -1
    for sep in SEPS:
        i = head.rfind(sep)
        if i >= 25 and i > best:
            best = i
    if best > 0:
        return s[:best].rstrip(' ,;:—–')
    cut = head.rfind(' ')
    return s[:cut if cut > 20 else limit].rstrip(' ,;:—–') + '…'


def title_lead(h):
    """Top story for a <title>: a natural clause near TITLE_LEAD_MAX, else the
    whole headline if it is not much longer, else a clause or word cut."""
    h = re.sub(r'\s+', ' ', h).strip()
    c = clause(h, TITLE_LEAD_MAX)
    if not c.endswith('…'):
        return c
    c = clause(h, TITLE_LEAD_HARD)
    if not c.endswith('…'):
        return c
    # No natural break: keep the whole headline and let Google shorten it,
    # rather than cutting it mid-phrase ourselves.
    return h if len(h) <= 120 else h[:100].rsplit(' ', 1)[0].rstrip(' ,;:—–') + '…'


def short_date(d):
    return f'{d.day} {MONTHS[d.month - 1][:3]} {d.year}'


def describe(d, heads):
    pre = f'Corridor Brief, {short_date(d)}: '
    room = DESC_MAX - len(pre)
    parts, used = [], 0
    for h in heads:
        h = h.rstrip('. ')
        add = len(h) + (2 if parts else 0)
        if used + add <= room:
            parts.append(h); used += add
        else:
            break
    if not parts:
        return pre + clause(heads[0], room - 1) if heads else pre.rstrip(': ')
    text = pre + '; '.join(parts)
    return text if text.endswith(('.', '?', '!', '…')) else text + '.'


def set_meta(page, key, kind, value):
    """Replace content of <meta {kind}="{key}" ...>. Returns (page, changed)."""
    pat = re.compile(r'(<meta\s+' + kind + r'="' + re.escape(key) + r'"\s+content=")([^"]*)(")')
    if not pat.search(page):
        return page, False
    new = pat.sub(lambda m: m.group(1) + esc(value) + m.group(3), page, count=1)
    return new, new != page


def fix_brief(path, used_titles):
    page = open(path, encoding='utf-8').read()
    tm = re.search(r'<title>(.*?)</title>', page, re.S)
    if not tm:
        return None
    cur = html.unescape(tm.group(1)).strip()
    if not DATE_ONLY.match(cur):
        used_titles.add(cur)
        return None
    heads = headlines(page)
    if not heads:
        return None
    d = datetime.date.fromisoformat(os.path.basename(path)[:-5])
    lead = title_lead(heads[0])
    title = f'{lead} | Corridor Brief'
    if title in used_titles:
        title = f'{lead} | Corridor Brief, {short_date(d)}'
    used_titles.add(title)
    desc = describe(d, heads)
    og_title = f'{clause(heads[0], 90)} | Corridor Brief, {short_date(d)}'
    page = page[:tm.start(1)] + esc(title) + page[tm.end(1):]
    page, _ = set_meta(page, 'description', 'name', desc)
    page, _ = set_meta(page, 'og:title', 'property', og_title)
    page, _ = set_meta(page, 'og:description', 'property', desc)
    page, _ = set_meta(page, 'twitter:title', 'name', og_title)
    page, _ = set_meta(page, 'twitter:description', 'name', desc)
    lm = re.search(r'(<script type="application/ld\+json">)(.*?)(</script>)', page, re.S)
    if lm:
        try:
            data = json.loads(lm.group(2))
            if isinstance(data, dict) and data.get('@type') == 'Report':
                data['description'] = desc
                data['headline'] = clause(heads[0], 110)
                body = json.dumps(data, ensure_ascii=False).replace('</', '<\\/')
                page = page[:lm.start(2)] + body + page[lm.end(2):]
        except ValueError:
            pass
    return page, title


def editions(root):
    out = []
    for path in sorted(glob.glob(os.path.join(root, 'brief', '20[0-9][0-9]-[01][0-9]-[0-3][0-9].html')), reverse=True):
        date = os.path.basename(path)[:-5]
        page = open(path, encoding='utf-8').read()
        if re.search(r'<meta[^>]+name="robots"[^>]+noindex', page):
            continue
        heads = headlines(page)
        out.append({'date': datetime.date.fromisoformat(date), 'slug': date,
                    'lead': heads[0] if heads else '', 'count': len(heads)})
    return out


def sitemap(root, eds, check):
    p = os.path.join(root, 'sitemap.xml')
    sm = open(p, encoding='utf-8').read()
    have = set(re.findall(r'<loc>([^<]+)</loc>', sm))
    add = []
    page = BASE + 'brief/editions.html'
    if page not in have:
        today = datetime.date.today().isoformat()
        add.append(f'  <url><loc>{page}</loc><lastmod>{today}</lastmod><changefreq>daily</changefreq><priority>0.7</priority></url>')
    for e in sorted(eds, key=lambda e: e['date']):
        u = f"{BASE}brief/{e['slug']}.html"
        if u not in have:
            add.append(f"  <url><loc>{u}</loc><lastmod>{e['slug']}</lastmod><changefreq>never</changefreq><priority>0.6</priority></url>")
    if add and not check:
        i = sm.rfind('</urlset>')
        sm = sm[:i] + '\n'.join(add) + '\n' + sm[i:]
        open(p, 'w', encoding='utf-8').write(sm)
    return len(add)


def build_editions_page(root, eds):
    idx = open(os.path.join(root, 'brief', 'index.html'), encoding='utf-8').read()
    a, b = idx.find('<main>'), idx.find('</main>')
    if a < 0 or b < 0:
        raise SystemExit('brief/index.html has no <main>; editions page not built')
    head, tail = idx[:a], idx[b + len('</main>'):]
    n = len(eds)
    title = 'Every Corridor Brief Edition, by Date | Joseph Soares'
    desc = (f'All {n} editions of the Corridor Brief, Joseph Soares’s daily intelligence '
            'brief, newest first, each with its top story.')
    head = re.sub(r'<title>.*?</title>', '<title>' + esc(title) + '</title>', head, count=1, flags=re.S)
    head, _ = set_meta(head, 'description', 'name', desc)
    head, _ = set_meta(head, 'og:title', 'property', title)
    head, _ = set_meta(head, 'og:description', 'property', desc)
    head, _ = set_meta(head, 'twitter:title', 'name', title)
    head, _ = set_meta(head, 'twitter:description', 'name', desc)
    head = re.sub(r'(<meta property="og:url" content=")[^"]*(")', r'\1' + BASE + r'brief/editions.html\2', head)
    head = re.sub(r'(<link rel="canonical" href=")[^"]*(")', r'\1' + BASE + r'brief/editions.html\2', head)
    head = re.sub(r'<link rel="alternate" hreflang[^>]*>\s*', '', head)
    head = re.sub(r'<script type="application/ld\+json">.*?</script>', '', head, flags=re.S)
    ld = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': title,
          'description': desc, 'url': BASE + 'brief/editions.html',
          'isPartOf': {'@type': 'WebSite', 'name': 'Joseph Soares', 'url': BASE},
          'author': {'@type': 'Person', 'name': 'Joseph Soares', 'url': BASE},
          'mainEntity': {'@type': 'ItemList', 'numberOfItems': n,
                         'itemListElement': [{'@type': 'ListItem', 'position': i + 1,
                                              'url': f"{BASE}brief/{e['slug']}.html"} for i, e in enumerate(eds)]}}
    head = head.replace('</head>', '<script type="application/ld+json">'
                        + json.dumps(ld, ensure_ascii=False) + '</script>\n</head>', 1)
    style = ('<style>.ed-month{font-family:\'Oswald\',sans-serif;text-transform:uppercase;letter-spacing:.14em;'
             'font-size:15px;color:var(--gold,#D4AF37);margin:34px 0 8px;font-weight:500}'
             '.ed-list{list-style:none;margin:0;padding:0}'
             '.ed-list li{padding:12px 0;border-bottom:1px solid rgba(242,239,233,.12)}'
             '.ed-list a{display:inline-block;min-height:24px;font-family:\'Oswald\',sans-serif;letter-spacing:.06em;'
             'font-size:15px;color:var(--bone,#F2EFE9);text-decoration:none}'
             '.ed-list a:hover{color:var(--gold,#D4AF37)}'
             '.ed-lead{display:block;font-size:17px;line-height:1.45;color:rgba(242,239,233,.78);margin-top:2px}</style>\n')
    head = head.replace('</head>', style + '</head>', 1)
    rows, month = [], None
    for e in eds:
        d = e['date']
        if (d.year, d.month) != month:
            if month:
                rows.append('</ul>')
            month = (d.year, d.month)
            en, fr = f'{MONTHS[d.month - 1]} {d.year}', f'{MOIS[d.month - 1]} {d.year}'
            rows.append(f'<h2 class="ed-month" data-en="{esc(en)}" data-fr="{esc(fr)}">{esc(en)}</h2>\n<ul class="ed-list">')
        day_en = d.strftime('%A') + f', {d.day} {MONTHS[d.month - 1]}'
        rows.append(f'<li><a href="/brief/{e["slug"]}.html">{esc(day_en)}</a>'
                    + (f'<span class="ed-lead">{esc(e["lead"])}</span>' if e['lead'] else '') + '</li>')
    if month:
        rows.append('</ul>')
    main = ('<main>\n  <div class="crumb"><a href="/intelligence.html">Corridor Intelligence</a> &#x203A; '
            '<a href="/brief/" data-en="Brief Archive" data-fr="Archives du Brief">Brief Archive</a> &#x203A; '
            '<span data-en="Every edition" data-fr="Toutes les éditions">Every edition</span></div>\n'
            '  <div class="cb-eyebrow" data-en="Corridor Brief" data-fr="Brief Corridor">Corridor Brief</div>\n'
            '  <h1 data-en="Every Edition" data-fr="Toutes les éditions">Every Edition</h1>\n'
            f'  <p class="cb-intro" data-en="All {n} editions of the daily Corridor Brief, newest first. Each line shows that day’s top story." '
            f'data-fr="Les {n} éditions du Brief Corridor, de la plus récente à la plus ancienne. Chaque ligne indique la nouvelle principale du jour.">'
            f'All {n} editions of the daily Corridor Brief, newest first. Each line shows that day’s top story.</p>\n'
            + '\n'.join(rows) + '\n</main>')
    return head + main + tail


def ensure_index_link(root, check):
    p = os.path.join(root, 'brief', 'index.html')
    page = open(p, encoding='utf-8').read()
    if '/brief/editions.html' in page:
        return False
    tab = ('<a class="int-tab" href="/dispatch.html" data-en="Dispatches" data-fr="Dépêches">Dispatches</a>')
    link = ('\n    <a class="int-tab" href="/brief/editions.html" data-en="Every edition" '
            'data-fr="Toutes les éditions">Every edition</a>')
    if tab not in page:
        print('WARN: brief/index.html tab row not found; editions link not added')
        return False
    if not check:
        open(p, 'w', encoding='utf-8').write(page.replace(tab, tab + link, 1))
    return True


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    check = '--check' in sys.argv
    root = os.path.abspath(args[0] if args else '.')
    used, fixed = set(), []
    for path in sorted(glob.glob(os.path.join(root, 'brief', '20[0-9][0-9]-[01][0-9]-[0-3][0-9].html'))):
        r = fix_brief(path, used)
        if r:
            fixed.append((os.path.relpath(path, root), r[1]))
            if not check:
                open(path, 'w', encoding='utf-8').write(r[0])
    eds = editions(root)
    added = sitemap(root, eds, check)
    page = build_editions_page(root, eds)
    ep = os.path.join(root, 'brief', 'editions.html')
    old = open(ep, encoding='utf-8').read() if os.path.exists(ep) else ''
    ed_changed = page != old
    if ed_changed and not check:
        open(ep, 'w', encoding='utf-8').write(page)
    linked = ensure_index_link(root, check)
    print(f'briefs retitled: {len(fixed)}')
    for f, t in fixed[-5:]:
        print('   ', f, '->', t)
    print(f'sitemap entries added: {added}')
    print(f'editions page: {len(eds)} editions, {"changed" if ed_changed else "unchanged"}')
    print(f'archive tab link added: {linked}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
