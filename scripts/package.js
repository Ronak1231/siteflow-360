// Builds dist/SiteFlow360-win32-x64/SiteFlow360.exe (run with: npm run package)
const { packager } = require('@electron/packager');
const fs = require('fs');

(async () => {
  const opts = {
    dir: '.',
    name: 'SiteFlow360',
    platform: 'win32',
    arch: 'x64',
    out: 'dist',
    overwrite: true,
    prune: true,
    appCopyright: 'Copyright (c) 2026 SiteFlow',
    appVersion: require('../package.json').version,
    win32metadata: { CompanyName: 'SiteFlow', ProductName: 'SiteFlow 360', FileDescription: 'SiteFlow 360 – Construction Management' },
    ignore: [/^\/dist($|\/)/, /^\/installer($|\/)/, /^\/installer-output($|\/)/, /^\/scripts($|\/)/, /^\/tests($|\/)/, /^\/PROJECT_MEMORY\.md$/, /^\/README\.md$/, /\.bat$/, /^\/\.git/]
  };
  // The icon can only be embedded when running on Windows (or with wine installed).
  if (process.platform === 'win32' || process.env.SF_ICON === '1') opts.icon = 'build/icon.ico';
  const out = await packager(opts);
  console.log('\nPackaged to:', out.join('\n'));
  if (!fs.existsSync('dist/SiteFlow360-win32-x64/SiteFlow360.exe')) { console.error('SiteFlow360.exe was not created'); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
