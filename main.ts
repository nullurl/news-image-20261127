// news-image-20261127 — hand the finished front page to the grader.
//
// The picture itself (entry.png, 1024x1024, drawn from Friday 27 November
// 2026's world news) already sits beside this file. This program does not
// draw anything: it loads the image, checks that it really is a PNG, and
// writes an exact copy to $MAKEFUN_OUTPUT_DIR/entry.png, creating the
// output directory first when it is missing.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The first eight bytes of every PNG file. Checking them keeps a corrupt
// or truncated render from ever reaching the judge.
const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

const ENTRY_NAME = 'entry.png';
const FALLBACK_OUTPUT_DIR = '/output';

function resolveOutputDir(): string {
  const fromEnvironment = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnvironment !== undefined && fromEnvironment.length > 0) {
    return fromEnvironment;
  }
  return FALLBACK_OUTPUT_DIR;
}

function loadEntryImage(): Buffer {
  const here = dirname(fileURLToPath(import.meta.url));
  const image = readFileSync(join(here, ENTRY_NAME));
  // The rules cap the entry at 1 MiB; refuse an oversize file here rather
  // than letting the gate reject it after submission.
  if (image.length > 1024 * 1024) {
    throw new Error(
      `${ENTRY_NAME} is over the 1 MiB limit (${image.length} bytes)`,
    );
  }
  if (
    image.length < PNG_SIGNATURE.length ||
    !image.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)
  ) {
    throw new Error(`${ENTRY_NAME} does not start with a PNG signature`);
  }
  return image;
}

function deliverEntry(): void {
  const outputDir = resolveOutputDir();
  mkdirSync(outputDir, { recursive: true });
  const image = loadEntryImage();
  writeFileSync(join(outputDir, ENTRY_NAME), image);
  // Read the copy back: a short write must fail loudly here, not ship a
  // truncated image to the grader.
  const written = readFileSync(join(outputDir, ENTRY_NAME));
  if (!written.equals(image)) {
    throw new Error(`round-trip check failed for ${ENTRY_NAME}`);
  }
}

deliverEntry();
