import { readFileSync } from 'node:fs';

const file = 'C:\\Users\\PhantomX\\.local\\share\\opencode\\tool-output\\tool_267108d70001CprBGmyuH9gKHN';
const html = readFileSync(file, 'utf8');

const patterns = [
  /--ast-global-color-[^;}]{0,40}/g,
  /body\s*\{[^}]{0,220}/g,
  /background(?:-color)?\s*:\s*#[fF][0-9a-fA-F]{2,5}\b/g,
  /background(?:-color)?\s*:\s*#(?:fff|FFF)[^0-9a-fA-F]/g,
  /@font-face[^}]{0,80}/g,
  /fonts\.googleapis[^"']{0,120}/g,
];

for (const re of patterns) {
  const found = [...html.matchAll(re)].map((m) => m[0]).slice(0, 30);
  console.log('=== ' + re.source.slice(0, 40));
  for (const f of found) console.log('   ' + f.replace(/\s+/g, ' ').slice(0, 160));
}
