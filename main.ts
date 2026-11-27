// news-image-20261127: the entry is the image beside this file.
// The program copies it to the grader's output directory as entry.png.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const IMAGE_NAME = 'entry.png';
const FALLBACK_DIR = '/output';
const DEFAULT_OUTPUT_DIR = FALLBACK_DIR;

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? DEFAULT_OUTPUT_DIR;
}

function sourceImage(): string {
  const path = fileURLToPath(new URL(`./${IMAGE_NAME}`, import.meta.url));
  if (!existsSync(path)) {
    throw new Error(`entry image missing: ${path}`);
  }
  return path;
}

const destDir = outputDir();
mkdirSync(destDir, { recursive: true });
copyFileSync(sourceImage(), join(destDir, IMAGE_NAME));
