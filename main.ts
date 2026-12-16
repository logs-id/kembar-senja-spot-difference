// Kembar Senja — entrypoint (Node 22, standard library only).
//
// The game is the static site under game/ (index.html + ES modules, no
// build step, no network). This program hands it in: it copies game/ and
// screenshots/ from beside this file into the output directory (/output
// in the grader, MAKEFUN_OUTPUT_DIR locally) and writes dossier.json
// there with buildDossier from the vendored make.fun library.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Two runs over the same repository write identical bytes.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the scorer's limits in the kit rules: the text cap shapes
// the dossier bytes; the rest let us refuse early with a readable reason
// instead of handing in an entry the scorer would reject.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function entryProblems(dir: string): string[] {
  const problems: string[] = [];
  const game = join(dir, 'game');
  const shots = join(dir, 'screenshots');
  if (!existsSync(join(game, 'index.html'))) problems.push('game/index.html is missing');
  if (existsSync(game)) {
    let files = 0;
    let bytes = 0;
    const walk = (d: string): void => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = join(d, e.name);
        if (e.isDirectory()) walk(p);
        else if (e.isFile()) { files++; bytes += lstatSync(p).size; }
        else problems.push(`game/${p.slice(game.length + 1)} is not a plain file`);
      }
    };
    walk(game);
    if (files > caps.game_max_files) problems.push(`game/ has ${files} files (max ${caps.game_max_files})`);
    if (bytes > caps.game_max_bytes) problems.push(`game/ is ${bytes} bytes (max ${caps.game_max_bytes})`);
  }
  if (!existsSync(shots)) problems.push('screenshots/ is missing');
  else {
    const names = readdirSync(shots).filter((n) => !n.startsWith('.'));
    if (names.length === 0) problems.push('screenshots/ holds no image');
    if (names.length > caps.screenshots.max) problems.push(`screenshots/ holds ${names.length} images (max ${caps.screenshots.max})`);
    for (const name of names) {
      const size = lstatSync(join(shots, name)).size;
      if (size > caps.screenshots.max_bytes) problems.push(`screenshots/${name} is ${size} bytes (max ${caps.screenshots.max_bytes})`);
    }
  }
  return problems;
}

mkdirSync(out, { recursive: true });
cpSync(join(root, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const problems = entryProblems(root);
if (problems.length > 0) {
  console.error(`main.ts: entry is not submittable (${problems.length} problem${problems.length === 1 ? '' : 's'}):`);
  for (const p of problems) console.error(`  ${p}`);
  process.exitCode = 1;
} else {
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    console.log(`Kembar Senja: game/, screenshots/ and dossier.json written to ${out}`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  }
}
