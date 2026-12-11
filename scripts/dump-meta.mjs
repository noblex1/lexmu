import fs from 'node:fs';
import path from 'node:path';

const dir = 'src/content/insights';
const out = [];

for (const f of fs.readdirSync(dir)) {
  const t = fs.readFileSync(path.join(dir, f), 'utf8');
  const title = t.match(/^title: "(.*)"$/m)?.[1] ?? '';
  const description = t.match(/^description: "(.*)"$/m)?.[1] ?? '';
  out.push({ f, title, description });
}

fs.writeFileSync('qa/insight-meta.json', JSON.stringify(out, null, 2));
console.log('written', out.length);
