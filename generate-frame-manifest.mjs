/**
 * generate-frame-manifest.mjs
 * 
 * Scans /public/frames/ for image files, sorts them numerically,
 * and writes a manifest.json for the client-side frame sequence engine.
 * 
 * Run: node generate-frame-manifest.mjs
 */

import { readdirSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const framesDir = join(__dirname, 'public', 'frames');
const outputPath = join(framesDir, 'manifest.json');

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);

// Read all image files from the frames directory
const files = readdirSync(framesDir).filter(file => {
  const ext = file.slice(file.lastIndexOf('.')).toLowerCase();
  return IMAGE_EXTENSIONS.has(ext);
});

// Sort numerically by extracting the number from the filename
files.sort((a, b) => {
  const numA = parseInt(a.match(/(\d+)/)?.[1] || '0', 10);
  const numB = parseInt(b.match(/(\d+)/)?.[1] || '0', 10);
  return numA - numB;
});

const manifest = {
  frames: files,
  count: files.length,
  generated: new Date().toISOString(),
};

writeFileSync(outputPath, JSON.stringify(manifest, null, 2));
console.log(`✓ Frame manifest generated: ${files.length} frames → ${outputPath}`);
