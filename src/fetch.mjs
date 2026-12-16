// Reads public data from the GitHub GraphQL API with GITHUB_TOKEN and writes data/profile.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log('GITHUB_TOKEN is not set: skipping fetch. The build will use sample data.');
  process.exit(0);
}

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'singularity-profile' },
  body: JSON.stringify({
    variables: { login: cfg.login },
    query: `query($login:String!){ user(login:$login){
      name createdAt
      followers{ totalCount }
      pinnedItems(first:6, types:REPOSITORY){ nodes{ ... on Repository{ name } } }
      repositories(ownerAffiliations:OWNER, isFork:false, privacy:PUBLIC, first:100, orderBy:{field:PUSHED_AT, direction:DESC}){
        nodes{ name url description stargazerCount primaryLanguage{ name }
          languages(first:10, orderBy:{field:SIZE, direction:DESC}){ edges{ size node{ name } } } }
      }
      contributionsCollection{ contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } } }
    } }`,
  }),
});
const json = await res.json();
if (!res.ok || json.errors) {
  console.error('GitHub API error:', JSON.stringify(json.errors || json));
  process.exit(1);
}
const u = json.data.user;
const bytes = new Map();
let totalBytes = 0;
for (const r of u.repositories.nodes) {
  for (const e of r.languages.edges) {
    bytes.set(e.node.name, (bytes.get(e.node.name) || 0) + e.size);
    totalBytes += e.size;
  }
}
const out = {
  name: u.name,
  joinedYear: new Date(u.createdAt).getUTCFullYear(),
  followers: u.followers.totalCount,
  totalStars: u.repositories.nodes.reduce((s, r) => s + r.stargazerCount, 0),
  pinned: u.pinnedItems.nodes.map((n) => n.name),
  repos: u.repositories.nodes.map((r) => ({ name: r.name, url: r.url, description: r.description, language: r.primaryLanguage?.name || '', stars: r.stargazerCount })),
  languages: [...bytes.entries()].sort((a, b) => b[1] - a[1]).map(([name, b]) => ({ name, share: totalBytes ? b / totalBytes : 0 })),
  contributions: {
    total: u.contributionsCollection.contributionCalendar.totalContributions,
    days: u.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays).map((d) => ({ date: d.date, count: d.contributionCount })),
  },
};
fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'data', 'profile.json'), JSON.stringify(out, null, 2));
console.log(`Saved ${cfg.login}: ${out.contributions.total} contributions, ${out.repos.length} public repos.`);
