// SANDBOX-ONLY stand-in for `vite build` (npm registry was unreachable, so Vite could not be installed).
// Bundles the real src/ with esbuild + React from a local global install, into dist-standin/.
// This is NOT a substitute for `npm run build`; it only lets the real source be rendered and tested.
import { build } from '/opt/npm-tools/node_modules/esbuild/lib/main.js';
import { cpSync, rmSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
rmSync('dist-standin', { recursive: true, force: true });
mkdirSync('dist-standin/static', { recursive: true });
await build({
  entryPoints: ['src/main.jsx'], bundle: true, minify: true, format: 'esm', target: 'es2020',
  jsx: 'automatic', outdir: 'dist-standin/static', entryNames: 'main', nodePaths: ['/opt/npm-tools/node_modules'],
  define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'info',
});
cpSync('public', 'dist-standin', { recursive: true });
let html = readFileSync('index.html', 'utf8')
  .replace('<script type="module" src="/src/main.jsx"></script>', '<script type="module" src="/static/main.js"></script>')
  .replace('</head>', '    <link rel="stylesheet" href="/static/main.css" />\n  </head>');
writeFileSync('dist-standin/index.html', html);
