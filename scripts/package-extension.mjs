import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const rootDir = process.cwd();
const distDir = resolve(rootDir, 'dist');
const manifestPath = resolve(distDir, 'manifest.json');
const releaseDir = resolve(rootDir, 'release');

if (!existsSync(manifestPath)) {
  console.error('Error: no existe dist/manifest.json. Ejecuta primero "npm run build".');
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const version = manifest.version || '0.0.0';
const zipName = `cleanlink-v${version}.zip`;
const zipPath = resolve(releaseDir, zipName);

mkdirSync(releaseDir, { recursive: true });
if (existsSync(zipPath)) {
  rmSync(zipPath, { force: true });
}

if (process.platform === 'win32') {
  execFileSync(
    'powershell',
    [
      '-NoProfile',
      '-Command',
      `Compress-Archive -Path "${distDir}\\*" -DestinationPath "${zipPath}" -Force`,
    ],
    { stdio: 'inherit' },
  );
} else {
  execFileSync('zip', ['-r', zipPath, '.'], { cwd: distDir, stdio: 'inherit' });
}

console.log(`Paquete generado correctamente: ${zipPath}`);
