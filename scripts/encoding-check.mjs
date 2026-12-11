import fs from 'node:fs';
import path from 'node:path';

const roots = ['src'];
const markers = ['\uFFFD', 'â€', 'Ã', 'Â', 'ðŸ'];
const hits = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir)) {
    const p = path.join(dir, entry);
    const stat = fs.statSync(p);
    if (stat.isDirectory()) walk(p);
    else if (/\.(md|astro|ts|js|css|json)$/.test(entry)) {
      const text = fs.readFileSync(p, 'utf8');
      text.split('\n').forEach((line, i) => {
        if (markers.some((m) => line.includes(m))) hits.push(`${p}:${i + 1}: ${line.trim()}`);
      });
    }
  }
}

roots.forEach(walk);
fs.writeFileSync('qa/encoding-check.txt', hits.length ? hits.join('\n') : 'clean');
console.log(hits.length ? `${hits.length} hits` : 'clean');
