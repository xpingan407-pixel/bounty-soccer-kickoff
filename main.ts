import { cp, mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  await mkdir(out, { recursive: true });
  await Promise.all([
    cp(path.join(here, 'game'), path.join(out, 'game'), { recursive: true }),
    stat(path.join(here, 'screenshots')).then(() =>
      cp(path.join(here, 'screenshots'), path.join(out, 'screenshots'), { recursive: true }),
    ).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== 'ENOENT') throw error;
    }),
  ]);
  const dossier = await buildDossier(out, caps);
  await writeFile(path.join(out, 'dossier.json'), dossier);
  console.log(Buffer.byteLength(dossier));
} catch (error) {
  if (error instanceof DossierError) {
    console.error(error.message);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
