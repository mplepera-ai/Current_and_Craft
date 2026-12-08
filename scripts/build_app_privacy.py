#!/usr/bin/env python3
"""Build every app and game privacy policy page from one shared template.

Usage:
  python scripts/build_app_privacy.py           write <slug>/privacy.html for every game
  python scripts/build_app_privacy.py --check   change nothing; fail if a page is out of date

Files:
  scripts/app_privacy/policy-template.html  the shared policy text, with {{field}} placeholders and
                                            sections marked <!-- section: id --> ... <!-- /section -->
  scripts/app_privacy/shared.json           field values every game uses unless it sets its own
  scripts/app_privacy/games/<slug>.json     one game: its name, package id, address and overrides

A game file may set:
  slug, name, package_id, effective_date, description, meta_description   (required)
  status                "final" or "provisional". Provisional is internal only: the page carries an
                        HTML comment saying so, never visible text.
  internal_notes        list of notes for maintainers. Never published on the page.
  fields                values for {{placeholders}}; they replace the shared.json values.
  section_overrides     {"<section id>": "<h2 id=\\"<section id>\\">Title</h2>\\n..."} replaces a
                        whole section (data collection, advertising, analytics, purchases,
                        audience, retention, or any other).
  omit_sections         section ids to leave out (for example ["purchases"] for a game with no
                        purchase). Leaving a section out also removes it from the contents list.

GitHub Pages serves <slug>/privacy.html at https://currentandcraft.net/<slug>/privacy.
No network access; standard library only.
"""
from __future__ import annotations

import argparse
import html
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'scripts' / 'app_privacy'
TEMPLATE = SOURCE / 'policy-template.html'
SHARED = SOURCE / 'shared.json'
GAMES = SOURCE / 'games'
SITE = 'https://currentandcraft.net/'

REQUIRED = ('slug', 'name', 'package_id', 'effective_date', 'description', 'meta_description')
ALLOWED = REQUIRED + ('status', 'internal_notes', 'fields', 'section_overrides', 'omit_sections')
SLUG = re.compile(r'^[a-z][a-z0-9-]*$')
PACKAGE = re.compile(r'^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$')
DATE = re.compile(r'^(January|February|March|April|May|June|July|August|September|October|'
                  r'November|December) [1-9][0-9]?, 20[0-9]{2}$')
SECTION = re.compile(r'<!-- section: ([a-z0-9-]+) -->\n(.*?)<!-- /section -->\n', re.S)
PLACEHOLDER = re.compile(r'{{([a-z_]+)}}')
HEADING = re.compile(r'<h2 id="([a-z0-9-]+)">(.*?)</h2>')


class PolicyError(Exception):
    pass


def url_for(slug: str) -> str:
    return f'{SITE}{slug}/privacy'


def page_for(slug: str) -> str:
    return f'{slug}/privacy.html'


def load_games() -> list[dict]:
    games = []
    for path in sorted(GAMES.glob('*.json')):
        game = json.loads(path.read_text(encoding='utf-8'))
        game['_file'] = path.relative_to(ROOT).as_posix()
        games.append(game)
    slugs = [g.get('slug') for g in games]
    packages = [g.get('package_id') for g in games]
    for label, values in (('slug', slugs), ('package_id', packages)):
        repeated = {v for v in values if values.count(v) > 1}
        if repeated:
            raise PolicyError(f'two games share the same {label}: {", ".join(sorted(repeated))}')
    return games


def _check_game(game: dict, sections: list[str]) -> None:
    where = game['_file']
    unknown = [k for k in game if not k.startswith('_') and k not in ALLOWED]
    if unknown:
        raise PolicyError(f'{where}: unknown key(s) {", ".join(unknown)}')
    for key in REQUIRED:
        if not str(game.get(key, '')).strip():
            raise PolicyError(f'{where}: "{key}" is required')
    if not SLUG.match(game['slug']):
        raise PolicyError(f'{where}: slug "{game["slug"]}" must be lower-case letters, digits, hyphens')
    if Path(where).stem != game['slug']:
        raise PolicyError(f'{where}: the file name must be the slug ({game["slug"]}.json)')
    if not PACKAGE.match(game['package_id']):
        raise PolicyError(f'{where}: package_id "{game["package_id"]}" is not an Android package name')
    if not DATE.match(game['effective_date']):
        raise PolicyError(f'{where}: effective_date must read like "December 8, 2026"')
    if game.get('status', 'final') not in ('final', 'provisional'):
        raise PolicyError(f'{where}: status must be "final" or "provisional"')
    for sid in list(game.get('section_overrides', {})) + list(game.get('omit_sections', [])):
        if sid not in sections:
            raise PolicyError(f'{where}: no section "{sid}" in the template ({", ".join(sections)})')
    for sid, body in game.get('section_overrides', {}).items():
        if not body.startswith(f'<h2 id="{sid}">'):
            raise PolicyError(f'{where}: the override for "{sid}" must start with <h2 id="{sid}">')


def render(game: dict, template: str | None = None, shared: dict | None = None) -> str:
    template = TEMPLATE.read_text(encoding='utf-8') if template is None else template
    shared = json.loads(SHARED.read_text(encoding='utf-8')) if shared is None else shared
    sections = SECTION.findall(template)
    ids = [sid for sid, _ in sections]
    _check_game(game, ids)
    overrides = game.get('section_overrides', {})
    omitted = set(game.get('omit_sections', []))

    kept: list[str] = []

    def section(match: re.Match) -> str:
        sid, body = match.group(1), match.group(2)
        if sid in omitted:
            return ''
        body = overrides[sid].rstrip('\n') + '\n' if sid in overrides else body
        kept.append(body)
        return body

    text = SECTION.sub(section, template)
    text = re.sub(r'\n{3,}', '\n\n', text)
    contents = '\n'.join(f'<li><a href="#{sid}">{title}</a></li>'
                         for body in kept for sid, title in HEADING.findall(body))
    values = {k: v for k, v in shared.items() if not k.startswith('_')}
    values.update(game.get('fields', {}))
    for key in REQUIRED:
        values[key] = game[key]
    values['url'] = url_for(game['slug'])
    values['contents'] = contents

    used = set()

    def fill(match: re.Match) -> str:
        key = match.group(1)
        if key not in values:
            raise PolicyError(f'{game["_file"]}: no value for {{{{{key}}}}}')
        used.add(key)
        return str(values[key])

    text = PLACEHOLDER.sub(fill, text)
    unused = set(game.get('fields', {})) - used
    if unused:
        raise PolicyError(f'{game["_file"]}: fields not used by the template: {", ".join(sorted(unused))}')
    if '{{' in text or '}}' in text:
        raise PolicyError(f'{game["_file"]}: a placeholder was left in the page')
    note = (f'<!-- Built by scripts/build_app_privacy.py from {game["_file"]} and '
            f'scripts/app_privacy/policy-template.html. Edit those files, not this page. -->\n')
    if game.get('status') == 'provisional':
        note += ('<!-- PROVISIONAL (internal): this game is still in development. Verify this policy '
                 'against its final build before it is submitted to Google Play. -->\n')
    first_line_end = text.index('\n') + 1
    return text[:first_line_end] + note + text[first_line_end:]


def visible_text(page: str) -> str:
    """The text a reader sees, with whitespace collapsed (comments and tags removed)."""
    page = re.sub(r'<!--.*?-->', ' ', page, flags=re.S)
    page = re.sub(r'<[^>]+>', ' ', page)
    return ' '.join(html.unescape(page).split())


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--check', action='store_true', help='fail if a page is out of date')
    args = parser.parse_args()
    try:
        games = load_games()
        pages = {page_for(g['slug']): render(g) for g in games}
    except PolicyError as problem:
        print(f'FAIL: {problem}')
        return 1
    stale = []
    for page, text in pages.items():
        path = ROOT / page
        current = path.read_text(encoding='utf-8') if path.exists() else None
        if current == text:
            print(f'up to date: {page}')
        elif args.check:
            stale.append(page)
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding='utf-8')
            print(f'wrote: {page}')
    if stale:
        print('FAIL: out of date (run python scripts/build_app_privacy.py): ' + ', '.join(stale))
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
