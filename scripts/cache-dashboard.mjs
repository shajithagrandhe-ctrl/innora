import { readdir, writeFile } from 'node:fs/promises';

const assets = ['dashboard/index.html', ...(await readdir('dist/dashboard/assets')).map(name => `dashboard/assets/${name}`)];
await writeFile('dist/dashboard-cache.js', `self.INNORA_DASHBOARD_ASSETS=${JSON.stringify(assets)};\n`);
