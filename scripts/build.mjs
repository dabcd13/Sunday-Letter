import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const text = name => readFile(new URL(name, root), 'utf8');
const base64 = async name => (await readFile(new URL(name, root))).toString('base64');
const photos = {};
for (const name of ['table', 'garden', 'morning']) {
  photos[name] = 'data:image/jpeg;base64,' + await base64('assets/' + name + '.jpg');
}

let css = await text('src/style.css');
for (const name of ['fraunces', 'fraunces-italic', 'dm-sans']) {
  css = css.replace('font:' + name + ';', 'data:font/woff2;base64,' + await base64('assets/fonts/' + name + '.woff2'));
}
for (const family of ['fraunces', 'dm-sans']) {
  css += '\n/* ' + (await text('assets/fonts/' + family + '-LICENSE.txt')).replaceAll('*/','* /') + ' */';
}
const scripts = await Promise.all(['src/app.js', 'src/storyboard.js', 'src/views.js'].map(text));
const js = scripts.join('\n').replace('/*PHOTOS*/', () => JSON.stringify(photos));
const html = (await text('src/layout.html')).replace('/*STYLE*/', () => css).replace('/*APP*/', () => js);
await writeFile(new URL('web/index.html', root), html);
