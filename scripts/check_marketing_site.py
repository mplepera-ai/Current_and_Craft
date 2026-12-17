#!/usr/bin/env python3
"""Offline, dependency-free marketing-site integrity check.

Usage: python scripts/check_marketing_site.py
Scope: the eleven public marketing pages, the branded 404 page and the app/game
privacy policies listed in APP_POLICIES.
No requests, analytics, app access, or quote submissions are made.
"""
from __future__ import annotations

import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import sys
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
PAGES = (
    'index.html', 'engineering.html', 'stormroute.html', 'copestone.html', 'reamwright.html',
    'project-management.html', 'games.html', 'tresanor.html', 'exfiltration-trench-design.html', 'capital-improvement-plan.html', 'stagewick.html',
    'privacy.html', 'contact.html', '404.html',
)
CANONICAL = 'https://currentandcraft.net/'
# App and game privacy policies: one folder per app, page <app>/privacy.html, served by
# GitHub Pages at the extensionless address /<app>/privacy. They are built from one shared
# template by scripts/build_app_privacy.py, and listed here from its game files
# (scripts/app_privacy/games/<app>.json), so a new game needs no change in this file.
sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_app_privacy  # noqa: E402

APP_POLICY_GAMES = build_app_privacy.load_games()
APP_POLICIES = {
    build_app_privacy.page_for(game['slug']): build_app_privacy.url_for(game['slug'])
    for game in APP_POLICY_GAMES
}
CHECKED = PAGES + tuple(APP_POLICIES)
# The AdMob publisher entry for Current & Craft's games (Google's certification authority id).
ADMOB_RECORD = 'google.com, pub-4433661663415971, DIRECT, f08c47fec0942fa0'


class Document(HTMLParser):
    def __init__(self, source: str):
        super().__init__(convert_charrefs=True)
        self.lang = None
        self.h1_count = 0
        self.main_count = 0
        self.ids: list[str] = []
        self.links: list[dict[str, str]] = []
        self.assets: list[str] = []
        self.imgs: list[dict[str, str]] = []
        self.iframes: list[dict[str, str]] = []
        self.meta: dict[str, str] = {}
        self.canonical: list[str] = []
        self.jsonld: list[str] = []
        self.in_jsonld = False
        self.skip = False
        self.has_nav = False
        self.has_title = False
        self.page_current_count = 0
        self.external_links = []
        self.active_external = None
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'html':
            self.lang = a.get('lang')
        if tag == 'main':
            self.main_count += 1
        if tag == 'h1':
            self.h1_count += 1
        if tag == 'title':
            self.has_title = True
        if tag == 'nav':
            self.has_nav = True
        if a.get('id'):
            self.ids.append(a['id'])
        if tag == 'a':
            self.links.append(a)
            if a.get('aria-current') == 'page':
                self.page_current_count += 1
            if a.get('target') == '_blank':
                self.active_external = {'href': a.get('href', ''),
                                        'accessible_text': a.get('aria-label', '')}
            if a.get('class') and 'skip-link' in a['class'].split():
                self.skip = True
        if tag == 'img':
            self.imgs.append(a)
        if tag == 'iframe':
            self.iframes.append(a)
        if tag == 'meta':
            key = a.get('name') or a.get('property')
            if key:
                self.meta[key.lower()] = a.get('content', '')
        if tag == 'link' and 'canonical' in a.get('rel', '').split():
            self.canonical.append(a.get('href', ''))
        if tag == 'script' and a.get('type') == 'application/ld+json':
            self.in_jsonld = True
            self.jsonld.append('')
        for attr in ('src', 'data-src', 'data-ws-src'):
            if tag in ('img', 'script', 'iframe', 'source') and a.get(attr):
                self.assets.append(a[attr])
        if tag == 'link' and a.get('href') and any(x in a.get('rel', '').split() for x in ('stylesheet', 'icon', 'preload')):
            self.assets.append(a['href'])

    def handle_data(self, data):
        if self.in_jsonld:
            self.jsonld[-1] += data
        if self.active_external is not None:
            self.active_external['accessible_text'] += data

    def handle_endtag(self, tag):
        if tag == 'script':
            self.in_jsonld = False
        if tag == 'a' and self.active_external is not None:
            self.external_links.append(self.active_external)
            self.active_external = None


def canonical_for(page: str) -> str:
    if page in APP_POLICIES:
        return APP_POLICIES[page]
    return CANONICAL if page == 'index.html' else CANONICAL + page


def internal_path(url: str):
    p = urlsplit(url)
    if p.scheme or p.netloc or not p.path:
        return None
    name = unquote(p.path.lstrip('/'))
    if '..' in Path(name).parts:
        return None
    target = ROOT / name
    if target.is_dir():
        target /= 'index.html'
    return target, p.fragment


def check():
    issues = []
    stats = {'pages_checked': len(CHECKED), 'local_resources_checked': 0,
             'internal_links_checked': 0, 'jsonld_documents_checked': 0}
    parsed = {page: Document((ROOT / page).read_text(encoding='utf-8')) for page in CHECKED}
    for page, d in parsed.items():
        def fail(msg): issues.append(f'{page}: {msg}')
        if d.lang != 'en': fail('missing or unexpected html language')
        if d.h1_count != 1: fail(f'expected 1 h1; found {d.h1_count}')
        if d.main_count != 1: fail(f'expected 1 main; found {d.main_count}')
        if not d.has_title: fail('missing document title')
        if not d.has_nav: fail('missing navigation landmark')
        if not d.skip: fail('missing skip-to-content link')
        if len(d.ids) != len(set(d.ids)): fail('duplicate element IDs')
        if d.page_current_count > 1: fail('more than one aria-current=page navigation item')
        for link in d.external_links:
            if not any(hint in link['accessible_text'].lower() for hint in ('new tab', 'new window')):
                fail(f'new-tab link lacks accessible destination hint: {link["href"]}')
        if not d.meta.get('description'): fail('missing meta description')
        if page == '404.html':
            if 'noindex' not in d.meta.get('robots', '').lower(): fail('404 must be noindex')
            if d.canonical: fail('404 should not declare canonical marketing URL')
        elif d.canonical != [canonical_for(page)]:
            fail(f'canonical mismatch: {d.canonical!r}')
        if page != '404.html':
            for field in ('og:title', 'og:description', 'og:image', 'twitter:card'):
                if not d.meta.get(field): fail(f'missing social field {field}')
            if d.meta.get('og:url') != canonical_for(page): fail('og:url disagrees with canonical')
            if page != 'privacy.html' and page not in APP_POLICIES and not d.jsonld:
                fail('missing structured data')
        for record in d.jsonld:
            try:
                obj = json.loads(record)
                if obj.get('@context') != 'https://schema.org': fail('unexpected JSON-LD context')
                stats['jsonld_documents_checked'] += 1
            except (ValueError, AttributeError):
                fail('invalid JSON-LD')
        for img in d.imgs:
            if 'alt' not in img: fail(f'img without alt: {img.get("src", "")[:50]}')
            if not img.get('width') or not img.get('height'):
                fail(f'img missing intrinsic dimensions: {img.get("src", "")[:50]}')
        for frame in d.iframes:
            if not frame.get('title'): fail('iframe missing descriptive title')
        for link in d.links:
            url = link.get('href', '')
            if not url or url == '#' or url.lower().startswith('javascript:'):
                fail(f'empty or unsafe link destination: {url!r}')
                continue
            if link.get('target') == '_blank' and 'noopener' not in link.get('rel', '').split():
                fail(f'new tab missing noopener: {url}')
            if url.startswith(('mailto:', 'tel:', 'https:', 'http:')):
                continue
            p = urlsplit(url)
            if p.path or p.fragment:
                local = internal_path(url)
                target = local[0] if local else ROOT / page
                if not target.is_file():
                    fail(f'broken internal link {url}')
                    continue
                stats['internal_links_checked'] += 1
                if p.fragment:
                    key = target.relative_to(ROOT).as_posix()
                    if key in parsed:
                        td = parsed[key]
                    else:
                        td = Document(target.read_text(encoding='utf-8'))
                    if unquote(p.fragment) not in td.ids:
                        fail(f'broken fragment destination {url}')
        for url in d.assets:
            local = internal_path(url)
            if local is None: continue
            target = local[0]
            if not target.is_file():
                fail(f'missing local asset {url}')
                continue
            stats['local_resources_checked'] += 1
            if target.suffix in ('.css', '.js'):
                given = urlsplit(url).query
                expected = hashlib.sha256(target.read_bytes()).hexdigest()[:12]
                if given != 'v=' + expected:
                    fail(f'asset fingerprint for {url} must be v={expected}')
    # Each app policy page must match what the shared template builds from its game file.
    for game in APP_POLICY_GAMES:
        page = build_app_privacy.page_for(game['slug'])
        try:
            built = build_app_privacy.render(game)
        except build_app_privacy.PolicyError as problem:
            issues.append(f'{page}: {problem}')
            continue
        if (ROOT / page).read_text(encoding='utf-8') != built:
            issues.append(f'{page}: out of date with its template; run python scripts/build_app_privacy.py')
    # Site discovery is explicit: all eleven public marketing pages, no error page.
    try:
        tree = ET.parse(ROOT / 'sitemap.xml')
        urls = [x.text for x in tree.findall('.//{*}loc')]
        expected = {canonical_for(p) for p in CHECKED if p != '404.html'}
        if len(urls) != len(set(urls)) or set(urls) != expected:
            issues.append(f'sitemap URLs differ from the canonical pages and app policies: {urls}')
    except (OSError, ET.ParseError):
        issues.append('sitemap missing or invalid XML')
    if 'Sitemap: ' + CANONICAL + 'sitemap.xml' not in (ROOT / 'robots.txt').read_text():
        issues.append('robots.txt missing canonical sitemap URL')
    # app-ads.txt: the AdMob seller file the crawler reads at https://currentandcraft.net/app-ads.txt
    try:
        app_ads = (ROOT / 'app-ads.txt').read_bytes().decode('ascii')
    except OSError:
        issues.append('app-ads.txt is missing from the site root')
    except UnicodeDecodeError:
        issues.append('app-ads.txt must be plain ASCII (no byte-order mark or special characters)')
    else:
        records = []
        for number, raw_line in enumerate(app_ads.splitlines(), 1):
            line = raw_line.split('#')[0].strip()
            if not line:
                continue
            fields = [part.strip() for part in line.split(',')]
            if len(fields) not in (3, 4) or not all(fields[:3]) or fields[2].upper() not in ('DIRECT', 'RESELLER'):
                issues.append(f'app-ads.txt line {number} is not "domain, publisher id, DIRECT or RESELLER[, certification id]"')
            records.append(', '.join(fields))
        if ADMOB_RECORD not in records:
            issues.append(f'app-ads.txt is missing the AdMob record: {ADMOB_RECORD}')
        if not app_ads.endswith('\n'):
            issues.append('app-ads.txt must end with a newline')
    return stats, issues


if __name__ == '__main__':
    stats, issues = check()
    print(json.dumps({'status': 'PASS' if not issues else 'FAIL', **stats, 'issues': issues}, indent=2))
    sys.exit(1 if issues else 0)

# End of offline integrity check.
