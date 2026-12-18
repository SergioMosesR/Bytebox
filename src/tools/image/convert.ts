import type { Options } from './settings';

export type Result = { name: string; blob: Blob };
export const isPDF = (file: File) =>
  file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
const makeCanvas = (w: number, h: number) => {
  const width = Math.max(1, Math.round(w)),
    height = Math.max(1, Math.round(h));
  if (
    !width ||
    !height ||
    width > 16384 ||
    height > 16384 ||
    width * height > 24000000
  )
    throw new Error(
      'Image exceeds 24 MP or 16,384 pixels per side. Try a smaller scale.',
    );
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

async function loadImage(file: File, scale: number) {
  const img = new Image();
  const url = URL.createObjectURL(file);
  try {
    img.src = url;
    try {
      await img.decode();
    } catch {
      throw new Error(
        'Cannot read this image. Check the file and browser format support.',
      );
    }
    const canvas = makeCanvas(
      img.naturalWidth * scale,
      img.naturalHeight * scale,
    );
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function* pages(file: File, scale: number) {
  if (!isPDF(file)) {
    yield await loadImage(file, scale);
    return;
  }
  const [pdf, worker] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  pdf.GlobalWorkerOptions.workerSrc = worker.default;
  const root = new URL('/pdfjs/', location.href).href;
  const task = pdf.getDocument({
    data: await file.arrayBuffer(),
    cMapUrl: root + 'cmaps/',
    cMapPacked: true,
    standardFontDataUrl: root + 'standard_fonts/',
    wasmUrl: root + 'wasm/',
    iccUrl: root + 'iccs/',
  });
  try {
    const doc = await task.promise;
    if (doc.numPages > 40)
      throw new Error('Please split PDFs longer than 40 pages first.');
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const viewport = page.getViewport({ scale: (scale * 96) / 72 });
      const canvas = makeCanvas(viewport.width, viewport.height);
      await page.render({ canvas, viewport }).promise;
      page.cleanup();
      yield canvas;
    }
  } finally {
    await task.destroy();
  }
}

function encode(
  canvas: HTMLCanvasElement,
  type: string,
  quality = 1,
): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => {
        if (blob?.type === type) resolve(blob);
        else
          reject(new Error('Your browser cannot export this format. Try PNG.'));
      },
      type,
      quality,
    ),
  );
}

// Uncompressed bottom-up 24-bit BMP. Rows are padded to 4 bytes.
function bitmap(canvas: HTMLCanvasElement) {
  const { width: w, height: h } = canvas;
  const stride = (3 * w + 3) & ~3;
  const buf = new ArrayBuffer(54 + stride * h);
  const d = new DataView(buf);
  d.setUint16(0, 0x4d42, true);
  d.setUint32(2, buf.byteLength, true);
  d.setUint32(10, 54, true);
  d.setUint32(14, 40, true);
  d.setUint32(18, w, true);
  d.setUint32(22, h, true);
  d.setUint16(26, 1, true);
  d.setUint16(28, 24, true);
  d.setUint32(34, stride * h, true);
  const pixels = canvas.getContext('2d')!.getImageData(0, 0, w, h).data;
  const bytes = new Uint8Array(buf);
  for (let y = 0; y < h; y++) {
    let dest = 54 + (h - y - 1) * stride;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      bytes[dest++] = pixels[i + 2];
      bytes[dest++] = pixels[i + 1];
      bytes[dest++] = pixels[i];
    }
  }
  return new Blob([buf], { type: 'image/bmp' });
}

async function svgImage(canvas: HTMLCanvasElement, trace: boolean) {
  const { width, height } = canvas;
  let svg: string;
  if (trace) {
    const factor = Math.min(1, 1024 / Math.max(width, height));
    const temp = makeCanvas(width * factor, height * factor);
    const ctx = temp.getContext('2d')!;
    ctx.drawImage(canvas, 0, 0, temp.width, temp.height);
    const data = ctx.getImageData(0, 0, temp.width, temp.height);
    const worker = new Worker(new URL('./trace.worker.ts', import.meta.url), {
      type: 'module',
    });
    let timer: number | undefined;
    try {
      svg = await new Promise<string>((resolve, reject) => {
        timer = window.setTimeout(
          () =>
            reject(new Error('Tracing took too long. Try a smaller image.')),
          30000,
        );
        worker.onmessage = (e) => resolve(e.data);
        worker.onerror = () =>
          reject(new Error('Unable to trace this image. Try Embed.'));
        worker.postMessage(data, [data.data.buffer]);
      });
      svg = svg.replace(
        '<svg ',
        '<svg width="' + width + '" height="' + height + '" ',
      );
    } finally {
      clearTimeout(timer);
      worker.terminate();
    }
  } else {
    const dimensions = 'width="' + width + '" height="' + height + '"';
    svg =
      '<svg xmlns="http://www.w3.org/2000/svg" ' +
      dimensions +
      ' viewBox="0 0 ' +
      width +
      ' ' +
      height +
      '"><image ' +
      dimensions +
      ' href="' +
      canvas.toDataURL('image/png') +
      '"/></svg>';
  }
  return new Blob([svg], { type: 'image/svg+xml' });
}

async function exportImage(canvas: HTMLCanvasElement, options: Options) {
  const { format, quality } = options;
  if (format === 'SVG') return svgImage(canvas, options.trace);
  if (format === 'JPEG' || format === 'BMP') {
    const ctx = canvas.getContext('2d')!;
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (format === 'BMP') return bitmap(canvas);
  return encode(canvas, 'image/' + format.toLowerCase(), quality / 100);
}

export async function convert(
  files: File[],
  options: Options,
  progress: (s: string) => void,
  signal: AbortSignal,
) {
  const { format, scale } = options;
  const results: Result[] = [];
  const pdf =
    format === 'PDF'
      ? await (await import('pdf-lib')).PDFDocument.create()
      : null;
  let count = 0,
    size = 0;
  const used = new Set<string>();
  for (const file of files) {
    const stem =
      file.name
        .replace(/\.[^.]+$/, '')
        .replace(/[^\p{L}\p{N} _.-]/gu, '_')
        .slice(0, 100) || 'converted';
    let page = 0;
    try {
      for await (const canvas of pages(file, scale)) {
        try {
          signal.throwIfAborted();
          if (++count > 40) throw new Error('Export up to 40 pages at a time.');
          page++;
          const label = stem + (isPDF(file) ? '-page-' + page : '');
          progress('Converting ' + label + '…');
          if (pdf) {
            const png = await encode(canvas, 'image/png');
            size += canvas.width * canvas.height * 4;
            if (size > 192000000)
              throw new Error(
                'PDF batch is too large. Lower the scale or use fewer pages.',
              );
            const image = await pdf.embedPng(await png.arrayBuffer());
            const width = image.width * 0.75,
              height = image.height * 0.75;
            pdf.addPage([width, height]).drawImage(image, { width, height });
            await image.embed();
          } else {
            const blob = await exportImage(canvas, options);
            size += blob.size;
            if (size > 128 * 1024 * 1024)
              throw new Error(
                'Result exceeds 128 MB. Try fewer files or a lower scale.',
              );
            const ext = format === 'JPEG' ? 'jpg' : format.toLowerCase();
            let name = label + '.' + ext;
            let n = 1;
            while (used.has(name.toLowerCase()))
              name = label + '-' + ++n + '.' + ext;
            used.add(name.toLowerCase());
            results.push({ name, blob });
          }
        } finally {
          canvas.width = canvas.height = 0;
        }
      }
    } catch (err) {
      throw new Error(
        file.name +
          ' — ' +
          (err instanceof Error ? err.message : 'Conversion failed.'),
        { cause: err },
      );
    }
  }
  if (pdf) {
    progress('Building PDF…');
    const bytes = await pdf.save();
    results.push({
      name:
        files.length === 1
          ? files[0].name.replace(/\.[^.]*$/, '') + '.pdf'
          : 'bytebox.pdf',
      blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
    });
  }
  return results;
}

export async function archive(results: Result[]) {
  const { zipSync } = await import('fflate');
  const entries: Record<string, Uint8Array> = {};
  for (const result of results)
    entries[result.name] = new Uint8Array(await result.blob.arrayBuffer());
  return new Blob([new Uint8Array(zipSync(entries, { level: 0 }))], {
    type: 'application/zip',
  });
}
