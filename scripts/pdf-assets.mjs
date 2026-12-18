import { cpSync } from 'node:fs';
for (const item of ['standard_fonts', 'cmaps', 'wasm', 'iccs', 'LICENSE']) {
  cpSync('node_modules/pdfjs-dist/' + item, 'public/pdfjs/' + item, {
    recursive: true,
  });
}
for (const name of ['space-grotesk', 'plus-jakarta-sans']) {
  cpSync(
    'node_modules/@fontsource-variable/' + name + '/LICENSE',
    'public/licenses/' + name + '.txt',
  );
}
