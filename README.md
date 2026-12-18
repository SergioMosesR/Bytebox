# ByteBox

Static React + TypeScript toolkit for tools.sergiomoses.site. The interface uses locally bundled Space Grotesk and Plus Jakarta Sans fonts, with JetBrains Mono in the editors. The home page searches tools by name and format. Press / to focus search.

## Development

Tested with Node 24 and npm 11. From this directory run

```sh
npm ci
npm run dev
```

Use `npm run lint`, `npm run build`, then `npm run preview` to test the production site. The npm predev and prebuild scripts copy local PDF.js resources and font licenses into public. Keep the scripts directory. Use HTTP on localhost or HTTPS for clipboard and Web Crypto support.

## Deploy

Upload the entire contents of dist to the existing Cloudflare Worker, including assets, licenses, pdfjs and brand/. Keep index.html at the top level. Alternatively, after building and confirming that the Worker name in wrangler.jsonc matches your account, run `npx wrangler deploy`. The existing HashRouter links are preserved. The new tool uses /#/tools/image.

## Image Converter

1. Drop images or PDFs, or use Choose files. Use the arrows to set the page order.
2. Choose the target format and scale. JPEG and WebP also offer a quality slider.
3. Click Convert. Download a file, save multiple images as ZIP, or select Use results as input for another pass. This action replaces the input queue with the converted files and resets scale to 100%. For mixed input types the first input determines the reverse target. Download the original results before changing the options.
4. This tab stores output settings in sessionStorage. On this device uses localStorage. Off clears the settings and disables writes while this tool stays open. The initial default is This tab. Files and passwords are never written to these stores. Reloading or leaving the tool clears the file queue.

### Format behavior

- Input and output support WebP, PNG, JPEG, BMP, SVG and PDF. GIF and AVIF are input-only when decoded by the browser. Animations become single frames.
- SVG Embed contains an inline PNG. Trace creates simplified vector paths, limited to 24 colors and a 1024 px tracing preview. It works best for flat artwork. SVG input is rendered through the browser, so avoid linked images or external fonts. Original SVG layers and document metadata are not preserved.
- JPEG and 24-bit BMP flatten transparency onto white. Some browsers lack WebP encoding.
- PDF pages are rendered at 96 dpi at 100% scale. PDF output combines pages as raster images. Text, forms, links and original vectors are flattened. Encrypted PDFs are unsupported.
- Up to 20 input files totaling 100 MiB, 40 pages, 24 MP and 16,384 px per side per rendered image. PDF generation caps the total at 48 MP. Combined image outputs are capped at 128 MiB. Lower the scale or split large batches if necessary. Reuse is available within the input limits.

## Source guide

- src/index.css provides the shared palette and responsive layout.
- src/config/tools.ts registers names, icons and search keywords. src/pages/ToolPage.tsx lazy-loads each tool.
- src/tools/image/convert.ts handles Canvas, PDF, ZIP and format conversion. trace.worker.ts processes vector tracing off the UI thread. settings.ts manages preferences.
- The other tools are Data Converter, Base64 Converter, UUID Generator, Timestamp Converter and Hash Generator with bcrypt.
