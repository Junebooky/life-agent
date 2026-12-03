import { readFile, writeFile } from 'node:fs/promises';

// Expo's single-page export uses the default HTML template even with a +html route.
const target = new URL('../dist/index.html', import.meta.url);
const html = await readFile(target, 'utf8');
const templateLanguage = /(<html\b[^>]*\blang=)["'][a-zA-Z-]+["']/i;
if (!templateLanguage.test(html)) throw new Error('Missing document language in the Expo web export');
await writeFile(target, html.replace(templateLanguage, '$1"ko"'));
