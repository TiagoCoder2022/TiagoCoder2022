import { escapeXml } from './util.mjs';

// Centred row of text links under the hero. Returns { html, assets } like the original helper.
export function renderLinks(p) {
  const links = (p.links || []).filter((l) => l.url && l.label);
  if (!links.length) return { html: '', assets: {} };
  const items = links.map((l) => `<a href="${escapeXml(l.url)}">${escapeXml(l.label)}</a>`).join(' &nbsp;·&nbsp; ');
  return { html: `<p align="center">${items}</p>`, assets: {} };
}
