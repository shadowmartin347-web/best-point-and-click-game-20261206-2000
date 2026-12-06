// The Lighthouse Keeper's Last Night — a point and click game for make.fun.
// main.ts (Node 22, standard library only) hands the entry in: it copies
// game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The entry is a lighthouse game, so the hand-in keeps the light on: copy the
// game and its screenshots, then let the vendored library write the dossier.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files in all).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function treeSummary(dir: string): string {
  // A one-line census of what was handed in, printed on success so a local
  // run can see the shape of the entry at a glance.
  let files = 0;
  let bytes = 0;
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.isFile()) {
        files += 1;
        bytes += statSync(path).size;
      }
    }
  }
  return `${files} files, ${bytes} bytes`;
}

function tryChmod(path: string, mode: number): void {
  // Best effort only: the output root may be pre-created by the harness
  // under another owner (chmod then fails EPERM), but the files and
  // directories this run created are ours and chmod fine. A mode fix must
  // never turn an otherwise successful hand-in into a failed run.
  try {
    chmodSync(path, mode);
  } catch {
    // Leave the existing mode alone.
  }
}

function chmodTree(dir: string): void {
  // The grader reads /output as a different user, and copies keep their
  // read-only source modes while new directories take the process umask:
  // make every directory 0755 and every file 0644 so the reader can read
  // everything. Symlinks are skipped, never followed (there are none).
  tryChmod(dir, 0o755);
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) continue;
      const path = join(current, entry.name);
      if (entry.isDirectory()) {
        tryChmod(path, 0o755);
        stack.push(path);
      } else if (entry.isFile()) {
        tryChmod(path, 0o644);
      }
    }
  }
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  chmodTree(out);
  console.log(`dossier written: game/ ${treeSummary(join(out, 'game'))}; screenshots/ ${treeSummary(join(out, 'screenshots'))}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
