// The Clockmaker's Vault — make.fun entry handover (Node 22, stdlib only).
// Copies game/ and screenshots/ from beside this file into the output
// directory and writes dossier.json with buildDossier from the vendored
// make.fun library (vendor/makefun-game.ts, byte-identical to the kit).
// Grader: /output is the writable mount, /bot (this repo) is read-only.
// Locally: MAKEFUN_OUTPUT_DIR stands in for /output.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR
  || (existsSync('/output') ? '/output' : join(here, 'out'));

// Prepare the output directory: create it if needed, then clear only its
// contents — never remove or chmod the directory itself (the grader owns it).
mkdirSync(out, { recursive: true });
for (const name of readdirSync(out)) {
  rmSync(join(out, name), { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));

// Make every output file world-readable (0644) so the sealed scorer can
// read them whatever umask the sandbox ran with. Directories are left as
// they are; the output directory itself is never chmodded.
function chmodFiles(dir: string): void {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) chmodFiles(path);
    else chmodSync(path, 0o644);
  }
}
chmodFiles(out);
console.log(`escape-room: handed in game/ + screenshots/ + dossier.json -> ${out}`);
