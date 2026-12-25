/**
 * Post-build CSS gate for dist/style.css.
 *
 * Why this exists: bundleless mode sweeps src/style.css into the Rspack entry
 * graph in addition to output.copy, so two writers could race on the same
 * dist/style.css and concatenate a duplicated tail rule with a stray fragment
 * (see v1.0.2 / v1.0.3 published artifact). rslib.config.ts now keeps CSS on
 * the copy path only; this script is the safety net that fails the build
 * instead of shipping a malformed stylesheet to npm.
 *
 * It also re-adds the license banner header, because copy-only assets are not
 * touched by the Rspack BannerPlugin.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const cssPath = join(root, 'dist/style.css');

if (!existsSync(cssPath)) {
  console.error('[check-dist-css] dist/style.css not found');
  process.exit(1);
}

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const meta = [pkg.name, `v${pkg.version}`, pkg.license, pkg.homepage || pkg.repository?.url]
  .filter(Boolean)
  .join(' | ');
const BANNER = `/*! ${meta} */`;

let raw = readFileSync(cssPath, 'utf8');

// 1. Banner: copy-only assets bypass the Rspack BannerPlugin, so prepend it.
if (!raw.startsWith('/*!')) {
  raw = `${BANNER}\n${raw}`;
}

// 2. Structural validation on the comment-stripped stylesheet.
const noComments = raw.replace(/\/\*[\s\S]*?\*\//g, '');
const errors = [];

const openBraces = (noComments.match(/\{/g) || []).length;
const closeBraces = (noComments.match(/\}/g) || []).length;
if (openBraces !== closeBraces) {
  errors.push(`unbalanced braces: ${openBraces} '{' vs ${closeBraces} '}'`);
}

const chunks = noComments.split('}').map((c) => c.trim()).filter(Boolean);
const seenSelectors = new Set();

for (const chunk of chunks) {
  const braceIdx = chunk.indexOf('{');
  if (braceIdx === -1) {
    errors.push(`declaration outside any rule: "${chunk.slice(0, 60)}"`);
    continue;
  }
  const selector = chunk.slice(0, braceIdx).trim();
  const body = chunk.slice(braceIdx + 1).trim();
  if (!selector) {
    errors.push(`empty selector for rule body "${body.slice(0, 60)}"`);
  }
  if (!body) {
    errors.push(`empty rule body for selector "${selector}"`);
  }
  if (body.includes('{') || body.includes('}')) {
    errors.push(`nested/unbalanced rule for selector "${selector}"`);
  }
  const normalized = selector.replace(/\s+/g, ' ');
  if (seenSelectors.has(normalized)) {
    errors.push(`duplicated selector: "${selector}"`);
  }
  seenSelectors.add(normalized);
}

if (errors.length > 0) {
  console.error('[check-dist-css] dist/style.css is malformed:');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

writeFileSync(cssPath, raw);
console.log(`[check-dist-css] dist/style.css OK (${seenSelectors.size} rules, banner attached)`);
