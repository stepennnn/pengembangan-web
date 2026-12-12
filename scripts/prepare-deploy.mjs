
import {
  cpSync,
  mkdirSync,
  readdirSync,
  rmSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'deploy');

const excluded = new Set([
  '.git',
  '.vercel',
  'node_modules',
  'MyTask',
  'MyPortfolio',
  'TuneSpace',
  'deploy',
  'scripts',
  'package.json',
  'package-lock.json',
  'vercel.json',
  '.gitignore',
  '.env',
  '.env.local',
  'README.md',
]);

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (excluded.has(entry.name)) continue;

  cpSync(
    join(root, entry.name),
    join(output, entry.name),
    { recursive: true }
  );
}

console.log('Website utama berhasil disiapkan.');
