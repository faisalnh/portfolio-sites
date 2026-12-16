import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { renderPortfolio } from './render.mjs';

const local = path => new URL(path, import.meta.url);
const content = JSON.parse(await readFile(local('portfolio.json'), 'utf8'));
const portrait = await readFile(local('portrait.txt'), 'utf8');
await mkdir(local('dist/'), { recursive: true });
await Promise.all([
  writeFile(local('dist/index.html'), renderPortfolio({ ...content, portrait })),
  copyFile(local('style.css'), local('dist/style.css')),
  copyFile(local('theme.js'), local('dist/theme.js')),
  copyFile(local('typing.mjs'), local('dist/typing.mjs')),
  copyFile(local('crt.mjs'), local('dist/crt.mjs')),
]);
if (content.training) {
  const { certificate } = content.training;
  await copyFile(local(certificate), local(`dist/${certificate}`));
}
