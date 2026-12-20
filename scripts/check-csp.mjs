// Check the final HTML, including the critical loader styles injected by Vite.
// A changed inline block needs its new hash reviewed and added to vercel.json.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
for (const name of ['', 'projects/', 'contact/', 'admin/']) {
  const file = 'dist/' + name + 'index.html';
  const html = readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
  const rules = config.headers.filter(rule => new RegExp('^' + rule.source + '$').test('/' + name));
  const policies = rules.flatMap(rule => rule.headers).filter(h => h.key === 'Content-Security-Policy');
  if (policies.length !== 1) throw new Error('Expected one content security policy for ' + file);
  const directives = policies[0].value.split(';').map(d => d.trim().split(/\s+/));
  for (const [, tag, attrs, body] of html.matchAll(/<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
    if (tag === 'script' && /\bsrc=|\btype=["']application\/ld\+json["']/i.test(attrs)) continue;
    const hash = "'sha256-" + createHash('sha256').update(body).digest('base64') + "'";
    const directive = directives.find(d => d[0] === tag + '-src');
    if (!directive?.includes(hash)) throw new Error(file + ' has an unapproved inline ' + tag + ' ' + hash);
  }
}
