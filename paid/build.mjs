/* Cloudflare Pages build for the paid apps project (freezone-apps).
   Copies paid/ -> paid-dist/ and pulls the app icons from the hub's app folders,
   so no binary file has to be committed twice. */
import { readdir, mkdir, copyFile, rm } from 'node:fs/promises';
import { join, dirname, relative } from 'node:path';

const SRC = new URL('.', import.meta.url).pathname;
const OUT = join(SRC, '..', 'paid-dist');
const ICON_SRC = { pos: 'apps/pos', clinic: 'apps/clinic', crm: 'apps/crm' };

async function walk(dir, base = dir, out = []) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) await walk(p, base, out);
    else out.push(relative(base, p));
  }
  return out;
}

await rm(OUT, { recursive: true, force: true });
const files = (await walk(SRC)).filter((f) => f !== 'build.mjs');
for (const f of files) {
  const dst = join(OUT, f);
  await mkdir(dirname(dst), { recursive: true });
  await copyFile(join(SRC, f), dst);
}

let icons = 0;
for (const [slug, dir] of Object.entries(ICON_SRC)) {
  const abs = join(SRC, '..', dir);
  let names = [];
  try { names = await readdir(abs); } catch { continue; }
  for (const n of names) {
    if (!/\.(png|ico|jpg|jpeg|svg|webp)$/i.test(n)) continue;
    const dst = join(OUT, 'apps', slug, n);
    await mkdir(dirname(dst), { recursive: true });
    await copyFile(join(abs, n), dst);
    icons++;
  }
}
console.log('paid-dist built:', files.length, 'files,', icons, 'icons');
