import { createHash } from 'node:crypto';
import { cp, readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.join(root, 'dist');

// Vite must have built the React/TypeScript entry, not copied the raw HTML.
const tetris = await readFile(path.join(dist, 'tetris.html'), 'utf8');
if (/<script\b[^>]*\bsrc\s*=\s*["'][^"']*src\/main\.tsx(?:[?#][^"']*)?["']/i.test(tetris)) {
  throw new Error('Tetris was not compiled: dist/tetris.html still references main.tsx.');
}

// Never copy source tetris.html over Vite's output.
for (const name of ['index.html', 'make10.html', 'sudoku.html', 'balls.html', 'manifest.json', 'icons']) {
  await cp(path.join(root, name), path.join(dist, name), { recursive: true });
}

// Prevent GitHub Pages from processing the built site with Jekyll.
await writeFile(path.join(dist, '.nojekyll'), '');

async function listFiles(dir, prefix = '') {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const relative = prefix + entry.name;
    if (entry.isDirectory()) {
      result.push(...await listFiles(path.join(dir, entry.name), relative + '/'));
    } else if (entry.isFile()) {
      result.push(relative);
    }
  }
  return result;
}

const worker = await readFile(path.join(root, 'sw.js'), 'utf8');
const files = (await listFiles(dist)).filter(name => name !== 'sw.js' && name !== '.nojekyll').sort();
const hash = createHash('sha256');
hash.update(worker);
for (const name of files) {
  hash.update(name + '\0');
  hash.update(await readFile(path.join(dist, name)));
}
const version = hash.digest('hex').slice(0, 20);
const urls = ['./', ...files.map(name => './' + name.split('/').map(encodeURIComponent).join('/'))];
const versionPattern = /const CACHE_VERSION = 'development';/;
const listPattern = /const urlsToCache = \[[\s\S]*?\];/;
if (!versionPattern.test(worker) || !listPattern.test(worker)) {
  throw new Error('Service worker template is missing its cache version or file list.');
}
const builtWorker = worker
  .replace(versionPattern, `const CACHE_VERSION = '${version}';`)
  .replace(listPattern, `const urlsToCache = ${JSON.stringify(urls, null, 2)};`);
await writeFile(path.join(dist, 'sw.js'), builtWorker);
console.log(`Website ready in dist/; precaching ${urls.length} URLs (version ${version}).`);
