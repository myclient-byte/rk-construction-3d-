// Removes build files that no page uses (original images kept by the bundler).
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

if (!existsSync('dist/assets')) {
  console.log('No dist/assets directory found; skipping prune.');
  process.exit(0);
}

const walk = (d) =>
  readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const text = walk('dist')
  .filter((f) => /\.(html|css|js)$/.test(f))
  .map((f) => readFileSync(f, 'utf8'))
  .join('\n');

let n = 0;
let kb = 0;
for (const f of readdirSync('dist/assets')) {
  const p = join('dist/assets', f);
  if (!statSync(p).isFile()) continue;
  if (!text.includes(f)) {
    kb += statSync(p).size / 1024;
    rmSync(p);
    n++;
  }
}

console.log(`Pruned ${n} unused files (${Math.round(kb)} KB)`);
