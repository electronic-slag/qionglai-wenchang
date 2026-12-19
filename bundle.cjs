const fs = require('node:fs')
const code = require('esbuild').buildSync({
  entryPoints: ['src/app.js'],
  minify: true,
  write: false,
  bundle: true,
  format: 'iife',
  target: 'es2020',
}).outputFiles[0].text
const html = fs
  .readFileSync('src/template.html', 'utf8')
  .replace('__EDITOR_CSS__', () => fs.readFileSync('src/editor.css', 'utf8'))
  .replace('__EDITOR_HTML__', () => fs.readFileSync('src/editor.html', 'utf8'))
  .replace('__FONT__', () => fs.readFileSync('src/signs.woff2').toString('base64'))
  .replace('__JS__', () => code.replace(/<\/script/gi, '<\\/script'))
const notices = ['OFL.txt', 'node_modules/three/LICENSE'].map((f) => fs.readFileSync(f, 'utf8')).join('\n')
fs.mkdirSync('docs', { recursive: true })
fs.writeFileSync('docs/index.html', html.replace(/[ \t]+$/gm, '') + '\n<!--' + notices + '-->\n')
