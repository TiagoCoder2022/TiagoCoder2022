// Builds README.md and assets/*.svg from config.json + data/profile.json (or sample data).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from './singularity/index.mjs';
import { seededRandom } from './lib/random.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
const dataFile = path.join(ROOT, 'data', 'profile.json');

function sampleData() {
  const rand = seededRandom('sample');
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const days = [];
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - i);
    const wd = d.getUTCDay();
    const active = rand() < (wd === 0 || wd === 6 ? 0.3 : 0.7);
    days.push({ date: d.toISOString().slice(0, 10), count: active ? Math.floor(rand() * rand() * 14) + 1 : 0 });
  }
  return {
    joinedYear: 2022, followers: 9, totalStars: 21,
    pinned: [],
    repos: [1, 2, 3].map((i) => ({ name: `sample-repo-${i}`, url: '#', description: 'Sample repository, replaced by real data.', language: 'JavaScript', stars: i })),
    languages: [{ name: 'JavaScript', share: 0.42 }, { name: 'TypeScript', share: 0.23 }, { name: 'Java', share: 0.18 }, { name: 'HTML', share: 0.1 }, { name: 'CSS', share: 0.07 }],
    contributions: { total: days.reduce((s, d) => s + d.count, 0), days },
  };
}

const sample = !fs.existsSync(dataFile);
const data = sample ? sampleData() : JSON.parse(fs.readFileSync(dataFile, 'utf8'));
if (sample) console.log('No data/profile.json: using SAMPLE data. Do not publish this output.');

const names = new Set(data.repos.map((r) => r.name));
let featured = (cfg.featured || []).filter((n) => names.has(n));
if (!featured.length) featured = (data.pinned || []).filter((n) => names.has(n));
if (!featured.length) featured = [...data.repos].sort((a, b) => b.stars - a.stars).slice(0, 4).map((r) => r.name);

const profile = {
  login: cfg.login,
  name: cfg.name || data.name || cfg.login,
  headline: cfg.headline,
  intro: cfg.intro,
  now: cfg.now,
  links: cfg.links,
  featured,
  repos: data.repos,
  joinedYear: data.joinedYear,
  followers: data.followers,
  totalStars: data.totalStars,
  languages: data.languages,
  contributions: data.contributions,
  templateData: { singularity: { missionName: cfg.missionName, signoff: cfg.signoff } },
};

const { markdown, assets } = render(profile);
fs.mkdirSync(path.join(ROOT, 'assets'), { recursive: true });
for (const [rel, content] of Object.entries(assets)) fs.writeFileSync(path.join(ROOT, rel), content);
fs.writeFileSync(path.join(ROOT, 'README.md'), markdown);
console.log(`Wrote README.md and ${Object.keys(assets).length} assets${sample ? ' (sample data)' : ''}.`);
