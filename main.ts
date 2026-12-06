// main.ts — the entrypoint of The Lighthouse Keeper.
// Node 22, standard library only. It copies game/ and screenshots/ from
// this repository into the output directory and writes dossier.json
// with buildDossier from vendor/makefun-game.ts. It runs twice and must
// write the same bytes both times: it never removes the output directory
// itself, only refreshes the game/ and screenshots/ trees inside it.

import { fileURLToPath } from "node:url";
import { mkdir, rm, cp, writeFile, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

async function copyTreeIntoOutput(sourceName: string): Promise<void> {
  const source = join(repoRoot, sourceName);
  const destination = join(outputDir, sourceName);
  let sourceStat;
  try {
    sourceStat = await stat(source);
  } catch {
    throw new Error(
      `main.ts: expected ${sourceName}/ in the repository at ${source}, but it is missing`
    );
  }
  if (!sourceStat.isDirectory()) {
    throw new Error(`main.ts: expected ${sourceName}/ to be a directory, got a file`);
  }
  // Refresh the destination tree, never the output directory itself.
  await rm(destination, { recursive: true, force: true });
  await cp(source, destination, { recursive: true });
}

await mkdir(outputDir, { recursive: true });
await copyTreeIntoOutput("game");
await copyTreeIntoOutput("screenshots");

const dossierBytes = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});

await writeFile(join(outputDir, "dossier.json"), dossierBytes);
