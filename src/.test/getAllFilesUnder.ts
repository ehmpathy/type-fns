import { readdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * .what = every file under a dir, recursive, each as its full path
 * .why = the source guard and the dist guard each scan a whole tree for forbidden imports
 * .note = walks by hand, rather than via `recursive` + `Dirent.parentPath`, so it runs on any node version
 */
export const getAllFilesUnder = (input: { dir: string }): string[] =>
  readdirSync(input.dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(input.dir, entry.name);
    if (entry.isDirectory()) return getAllFilesUnder({ dir: path });
    if (entry.isFile()) return [path];
    return [];
  });
