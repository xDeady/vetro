// Builds the extension and packs dist/ into release/<name>-<version>.zip
// (manifest.json at the zip root — the format both Chrome Web Store and
// addons.mozilla.org expect).
import { execSync } from 'node:child_process';
import { readFileSync, mkdirSync } from 'node:fs';

const manifest = JSON.parse(readFileSync('public/manifest.json', 'utf8'));
const zipName = `glassmorphic-startpage-${manifest.version}.zip`;

execSync('npm run build', { stdio: 'inherit' });
mkdirSync('release', { recursive: true });
execSync(`rm -f "release/${zipName}"`, { stdio: 'inherit' });
execSync(`cd dist && zip -r -q "../release/${zipName}" .`, {
  stdio: 'inherit',
  shell: '/bin/bash',
});

console.log(`\nPacked: release/${zipName}`);
