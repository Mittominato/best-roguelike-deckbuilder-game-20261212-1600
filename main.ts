// Hand-in program for Ember & Tide — The Drowned Atlas.
//
// Everything a player needs already sits beside this file as plain
// static files, so the job here is deliberately small: mirror the
// playable folder and its four staged pictures into the grader's
// output directory, then summarise that mirror into dossier.json
// through the vendored make.fun helper. Running it twice over the
// same tree must produce identical bytes, so nothing here reads a
// clock, a random source, or the network.
//
// Try it locally with:
//   MAKEFUN_OUTPUT_DIR=/tmp/atlas-out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const entryFolder = dirname(fileURLToPath(import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const atlasPage = resolve(entryFolder, 'game', 'index.html');

if (!existsSync(atlasPage)) {
  console.error('No game/index.html next to main.ts — the atlas is missing its first page.');
  process.exit(1);
}

// The ceilings below are the scorer's, restated once so the dossier
// this program writes can never promise more than the gate accepts:
// four pictures, each a quarter megabyte at most, a bounded tree of
// game files, and a text budget the whole source comfortably fits.
const ceilings: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function mirror(folderName: string): void {
  const sourceFolder = resolve(entryFolder, folderName);
  const targetFolder = resolve(destination, folderName);
  mkdirSync(targetFolder, { recursive: true });
  if (existsSync(sourceFolder)) {
    cpSync(sourceFolder, targetFolder, { recursive: true });
  }
}

mkdirSync(destination, { recursive: true });
mirror('game');
mirror('screenshots');

try {
  const summary = buildDossier(destination, ceilings);
  writeFileSync(resolve(destination, 'dossier.json'), summary);
  console.log(`Atlas handed in: dossier.json (${summary.length} bytes) -> ${destination}`);
} catch (problem) {
  if (problem instanceof DossierError) {
    console.error(`The dossier builder refused this tree: ${problem.message}`);
    process.exitCode = 1;
  } else {
    throw problem;
  }
}
