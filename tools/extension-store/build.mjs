// Chrome Web Store package for DispatchDesk Companion.
//
//   node tools/extension-store/build.mjs [app url]
//
// Writes tools/extension-store/dist/dispatchdesk-companion-store-<version>.zip with manifest.json at the zip root.
// The store build differs from the zip the app serves in two ways:
//   - config.json points at the hosted app, so the extension connects by itself for a signed-in user;
//   - the app's site is a normal host permission and the "any site" optional permission is left out, because a store
//     user connects to the hosted app only. Self-hosted installs keep using the zip from the app.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createZip, folderEntries } from '../../server/src/services/zip.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, '../../extension');
const appUrl = (process.argv[2] || 'https://dispatchdeskcrm.com').replace(/\/$/, '');

const manifest = JSON.parse(fs.readFileSync(path.join(src, 'manifest.json'), 'utf8'));
manifest.host_permissions = [`${appUrl}/*`, ...manifest.host_permissions];
delete manifest.optional_host_permissions;

const entries = folderEntries(src, '')
  .filter((e) => !['manifest.json', 'config.json', 'README.md'].includes(e.name))
  .concat([
    { name: 'manifest.json', data: Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`) },
    { name: 'config.json', data: Buffer.from(`${JSON.stringify({ appUrl }, null, 2)}\n`) },
  ]);

const out = path.join(here, 'dist');
fs.mkdirSync(out, { recursive: true });
const file = path.join(out, `dispatchdesk-companion-store-${manifest.version}.zip`);
fs.writeFileSync(file, createZip(entries));
console.log(`${file}\n${entries.length} files, ${fs.statSync(file).size} bytes, version ${manifest.version}, app ${appUrl}`);
