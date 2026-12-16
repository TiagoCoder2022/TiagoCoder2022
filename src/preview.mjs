// Builds preview.html: README.md shown in light and dark at GitHub's README width, SVGs embedded.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const md = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
const uri = (rel, theme) => {
  const file = path.join(ROOT, rel.replace(/^\.\//, '').replace(/-(light|dark)\.svg$/, `-${theme}.svg`));
  return 'data:image/svg+xml;base64,' + fs.readFileSync(file).toString('base64');
};

function toHtml(theme) {
  let s = md.replace(/<picture>[\s\S]*?<img alt="([^"]*)" src="([^"]+)"[^>]*>\s*<\/picture>/g, (m, alt, src) => `<img alt="${alt}" src="${uri(src, theme)}" style="width:100%;display:block">`);
  const lines = s.split('\n'); const out = []; let list = false;
  for (const l of lines) {
    const inline = (t) => t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="#">$1</a>');
    if (l.startsWith('- ')) { if (!list) { out.push('<ul>'); list = true; } out.push('<li>' + inline(l.slice(2)) + '</li>'); continue; }
    if (list && !l.startsWith('  ')) { out.push('</ul>'); list = false; }
    if (l.startsWith('#### ')) out.push('<h4>' + l.slice(5) + '</h4>');
    else if (l.startsWith('> ')) out.push('<blockquote>' + inline(l.slice(2)) + '</blockquote>');
    else if (l === '>') continue;
    else if (l.startsWith('<a ') || l.startsWith('<p ') || l.startsWith('<img') || l.startsWith('<sub') || l.startsWith('  <sub') || l.startsWith('<details') || l.startsWith('</details') || l.startsWith('<summary')) out.push(l.replace(/<a href="[^"]*"/g, '<a href="#"'));
    else if (l.trim()) out.push('<p>' + inline(l) + '</p>');
  }
  if (list) out.push('</ul>');
  return out.join('\n');
}
const panel = (theme, bg, fg, muted) => `<section style="background:${bg};color:${fg};--m:${muted}"><h2>${theme} mode</h2>${toHtml(theme)}</section>`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Singularity README preview</title><meta name="claude:search" content="Preview of a GitHub profile README with a cinematic black hole hero whose accretion disk is drawn from contributions, a telemetry panel and a flight log, shown in light and dark mode at the README width."><style>
body{margin:0;padding:24px;background:#6e7681;display:flex;flex-wrap:wrap;gap:24px;justify-content:center;font:16px/1.5 -apple-system,Segoe UI,Helvetica,Arial,sans-serif}
section{width:888px;max-width:100%;padding:24px 32px;border-radius:12px;box-sizing:content-box}
h2{margin:0 0 16px;font-size:13px;opacity:.6}h4{font-size:16px;margin:24px 0 8px}
blockquote{margin:12px 0;padding:0 1em;border-left:.25em solid #8b949e;color:var(--m)}
a{color:#4493f8;text-decoration:none}code{background:#8b949e33;padding:.1em .3em;border-radius:6px;font-size:85%}
p[align=center]{text-align:center}ul{padding-left:2em}
</style></head><body>${panel('light', '#fff', '#1f2328', '#59636e')}${panel('dark', '#0d1117', '#e6edf3', '#9198a1')}</body></html>`;
fs.writeFileSync(path.join(ROOT, 'preview.html'), html);
console.log('Wrote preview.html');
