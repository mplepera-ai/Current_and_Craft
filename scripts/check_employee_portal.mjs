// Offline standalone employee entry check; no network or credentials.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve(import.meta.dirname,'..');
const html=readFileSync(resolve(root,'employee/index.html'),'utf8');
assert.match(html,/noindex,nofollow/);
assert.match(html,/id="launch-hub"[^>]+href="https:\/\/jarvis-hub-4ae58\.web\.app\/"/);
assert.doesNotMatch(html,/<script|<iframe|http-equiv="refresh"|[?&](token|jwt|credential)=/i);
assert.doesNotMatch(html,/id="sign-in"|id="sign-out"|src="portal\.js"/);
const csp=html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)?.[1];
assert.ok(csp);
const policies = new Map(csp.split(';').map(directive => {
  const [name, ...value] = directive.trim().split(/\s+/);
  return [name, value.join(' ')];
}));
assert.equal(policies.get('default-src'), "'none'");
for (const name of ['script-src', 'connect-src', 'child-src', 'frame-src']) {
  assert.equal(policies.get(name) ?? policies.get('default-src'), "'none'", name);
}
const employeeLinkPages = ['404.html', 'contact.html', 'copestone.html', 'engineering.html', 'games.html',
  'index.html', 'privacy.html', 'project-management.html', 'reamwright.html', 'stagewick.html',
  'stormroute.html', 'tresanor.html'];
for (const file of employeeLinkPages) {
  const page = readFileSync(resolve(root, file), 'utf8');
  const entry = page.match(/<a\b(?=[^>]*>Employee Login<\/a>)[^>]+>/)?.[0];
  assert.ok(entry, `Employee Login is missing from ${file}`);
  assert.match(entry, /\bhref="https:\/\/jarvis-hub-4ae58\.web\.app\/"/);
  assert.match(entry, /\breferrerpolicy="no-referrer"/);
}
console.log('PASS: Employee Login links directly to Firebase Hub and the legacy entry uses the same Hub');
