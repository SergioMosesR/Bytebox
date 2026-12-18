import { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  ArrowLeftRight,
  ChevronUp,
  ChevronDown,
  Download,
  FileText,
  Images,
  Plus,
  X,
  Upload,
  HardDrive,
  Settings2,
  LoaderCircle,
} from 'lucide-react';
import { archive, convert, isPDF, type Result } from './convert';
import {
  formats,
  readSettings,
  saveSettings,
  type Scope,
  type Options,
  type Format,
} from './settings';
import './image.css';

function bytes(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
  return (n / 1048576).toFixed(2) + ' MB';
}

function Thumbnail({ file }: { file: Blob }) {
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (!img.current) return;
    const url = URL.createObjectURL(file);
    img.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return file.type === 'application/pdf' ? (
    <FileText size={30} />
  ) : (
    <img ref={img} alt="" />
  );
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

const accept = '.jpg,.jpeg,.png,.webp,.svg,.bmp,.gif,.avif,.pdf';
const notes = {
  JPEG: 'Transparent areas become white.',
  BMP: 'Uncompressed 24-bit image with a white background.',
  PDF: 'One file with one page per image, in the order shown. PDF pages are flattened.',
  PNG: 'Lossless image with transparency.',
  WebP: 'Compressed image with transparency.',
  SVG: '',
};
export default function ImageConverter() {
  const [{ options, scope }, setSettings] = useState(readSettings);
  const [storageError, setStorageError] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const outputArea = useRef<HTMLElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const running = useRef<AbortController | null>(null);
  const { format, scale, quality, trace } = options;
  useEffect(() => () => running.current?.abort(), []);

  useEffect(() => {
    if (results.length && window.matchMedia('(max-width: 850px)').matches)
      outputArea.current?.scrollIntoView({ block: 'nearest' });
  }, [results]);

  function update(patch: Partial<Options>, remember = scope) {
    const next = { ...options, ...patch };
    setSettings({ scope: remember, options: next });
    setStorageError(!saveSettings(remember, next));
    if (Object.keys(patch).length) {
      setError('');
      setResults([]);
    }
  }

  function replace(next: File[]) {
    setError('');
    setFiles(next);
    setResults([]);
  }

  function add(list: FileList | null) {
    if (!list?.length || busy) return;
    const incoming = Array.from(list, (file) =>
      /\.svg$/i.test(file.name) && file.type !== 'image/svg+xml'
        ? new File([file], file.name, { type: 'image/svg+xml' })
        : file,
    );
    const next = [...files, ...incoming];
    if (
      next.length > 20 ||
      next.reduce((n, f) => n + f.size, 0) > 100 * 1024 * 1024
    )
      return setError('Choose up to 20 files totaling 100 MB or less.');
    const invalid = next.find(
      (f) =>
        !/\.(jpe?g|png|webp|svg|bmp|gif|avif|pdf)$/i.test(f.name) || !f.size,
    );
    if (invalid) return setError(invalid.name + ' is empty or unsupported.');
    replace(next);
  }

  function move(index: number, direction: number) {
    const next = [...files];
    const [file] = next.splice(index, 1);
    next.splice(index + direction, 0, file);
    replace(next);
  }

  function reuse() {
    const first = files[0].name.split('.').pop()?.toLowerCase();
    const previous = formats.find(
      (f) => f.toLowerCase() === first || (first === 'jpg' && f === 'JPEG'),
    );
    replace(
      results.map((r) => new File([r.blob], r.name, { type: r.blob.type })),
    );
    update({ format: previous ?? 'PNG', scale: 1 });
  }

  async function run() {
    const controller = new AbortController();
    running.current = controller;
    setResults([]);
    setBusy('Preparing files…');
    setError('');
    try {
      const output = await convert(files, options, setBusy, controller.signal);
      if (!controller.signal.aborted) setResults(output);
    } catch (e) {
      if (!controller.signal.aborted)
        setError(e instanceof Error ? e.message : 'Conversion failed.');
    } finally {
      setBusy('');
    }
  }

  async function saveAll() {
    setBusy('Preparing ZIP…');
    try {
      download(await archive(results), 'bytebox-images.zip');
    } catch {
      setError('Cannot create ZIP. Download files individually.');
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="image-work">
      <div className="file-column">
        <input
          hidden
          ref={picker}
          type="file"
          accept={accept}
          multiple
          onChange={(e) => {
            add(e.target.files);
            e.target.value = '';
          }}
        />
        <div
          className={
            'dropzone ' +
            (drag ? 'drag ' : '') +
            (files.length ? 'compact' : '')
          }
          onDragOver={(e) => {
            e.preventDefault();
            if (!busy) setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            add(e.dataTransfer.files);
          }}
        >
          {!files.length && (
            <>
              <div className="photo-stack" aria-hidden="true">
                <Images size={52} strokeWidth={1.45} />
              </div>
              <h2>Drop images or PDFs here</h2>
              <p>WebP, PNG, JPG, SVG, BMP, GIF, AVIF, PDF</p>
            </>
          )}
          <button
            className={'btn ' + (files.length ? '' : 'btn-primary')}
            disabled={!!busy}
            onClick={() => picker.current?.click()}
          >
            {files.length ? <Plus size={17} /> : <Upload size={17} />}
            {files.length ? 'Add files' : 'Choose files'}
          </button>
          {files.length ? (
            <button
              className="text-button"
              disabled={!!busy}
              onClick={() => replace([])}
            >
              Clear all
            </button>
          ) : (
            <small>Up to 20 files · 100 MB total</small>
          )}
        </div>
        {files.length > 0 && (
          <div className="files">
            {files.map((f, i) => (
              <div key={i} className="file-row">
                <div className="thumb">
                  {isPDF(f) ? <FileText /> : <Thumbnail file={f} />}
                </div>
                <div className="filename">
                  <strong title={f.name}>{f.name}</strong>
                  <small>{bytes(f.size)}</small>
                </div>
                {files.length > 1 && (
                  <>
                    <button
                      aria-label={'Move up ' + f.name}
                      disabled={!!busy || !i}
                      onClick={() => move(i, -1)}
                    >
                      <ChevronUp size={18} />
                    </button>
                    <button
                      aria-label={'Move down ' + f.name}
                      disabled={!!busy || i === files.length - 1}
                      onClick={() => move(i, 1)}
                    >
                      <ChevronDown size={18} />
                    </button>
                  </>
                )}
                <button
                  aria-label={'Remove ' + f.name}
                  disabled={!!busy}
                  onClick={() => replace(files.filter((_, j) => i !== j))}
                >
                  <X size={17} />
                </button>
              </div>
            ))}
          </div>
        )}
        {files.some((f) => /\.(gif|webp|avif|png)$/i.test(f.name)) && (
          <small>Animated images export as a single still frame.</small>
        )}
        {error && (
          <div className="tool-error" role="alert">
            {error}
          </div>
        )}
        {busy && (
          <div role="status" className="progress">
            <LoaderCircle size={18} />
            {busy}
          </div>
        )}
        {!!results.length && (
          <section ref={outputArea} className="results">
            <div className="result-title">
              <h2 role="status">Ready to download</h2>
              {results.length > 1 && (
                <button
                  className="btn btn-small"
                  onClick={saveAll}
                  disabled={!!busy}
                >
                  Download ZIP
                </button>
              )}
            </div>
            <div className="files">
              {results.map((r) => (
                <div className="file-row" key={r.name}>
                  <div className="thumb">
                    <Thumbnail file={r.blob} />
                  </div>
                  <div className="filename">
                    <strong title={r.name}>{r.name}</strong>
                    <small>{bytes(r.blob.size)}</small>
                  </div>
                  <button
                    className="btn btn-small"
                    onClick={() => download(r.blob, r.name)}
                  >
                    <Download size={16} /> Download
                  </button>
                </div>
              ))}
            </div>
            {results.length <= 20 &&
              results.reduce((n, r) => n + r.blob.size, 0) <=
                100 * 1024 * 1024 && (
                <button
                  className="text-button"
                  onClick={reuse}
                  disabled={!!busy}
                >
                  <ArrowLeftRight size={16} /> Use results as input
                </button>
              )}
          </section>
        )}
      </div>
      <fieldset className="settings" disabled={!!busy}>
        <h2>
          <Settings2 size={20} /> Output settings
        </h2>
        <label>
          Convert to
          <select
            className="tool-select"
            value={format}
            onChange={(e) => update({ format: e.target.value as Format })}
          >
            {formats.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </label>
        {format === 'SVG' && (
          <label>
            SVG mode
            <select
              className="tool-select"
              value={trace ? 'trace' : 'embed'}
              onChange={(e) => update({ trace: e.target.value === 'trace' })}
            >
              <option value="embed">Embed PNG</option>
              <option value="trace">Trace vector paths</option>
            </select>
          </label>
        )}
        <small>
          {format === 'SVG'
            ? trace
              ? 'Best for logos. Tracing simplifies details to 24 colors at up to 1024 px.'
              : 'Preserves image detail by embedding a PNG. No editable paths.'
            : notes[format]}
        </small>
        <label>
          Scale
          <select
            className="tool-select"
            value={scale}
            onChange={(e) => update({ scale: Number(e.target.value) })}
          >
            {[0.25, 0.5, 1, 2].map((s) => (
              <option key={s} value={s}>
                {s * 100}%
              </option>
            ))}
          </select>
        </label>
        {(format === 'WebP' || format === 'JPEG') && (
          <label>
            <span>
              Quality <b>{quality}%</b>
            </span>
            <input
              type="range"
              min={10}
              max={100}
              value={quality}
              onChange={(e) => update({ quality: Number(e.target.value) })}
            />
          </label>
        )}
        <button
          className="btn btn-primary"
          disabled={!files.length || !!busy}
          onClick={run}
        >
          {busy ? 'Working…' : 'Convert to ' + format}
          <ArrowRight size={17} />
        </button>
        <label className="memory">
          <span>
            <HardDrive size={16} /> Remember settings
          </span>
          <select
            className="tool-select"
            value={scope}
            onChange={(e) => update({}, e.target.value as Scope)}
          >
            <option value="session">This tab</option>
            <option value="local">On this device</option>
            <option value="off">Off</option>
          </select>
        </label>
        <small>
          {storageError
            ? 'Storage unavailable. Settings may not persist.'
            : 'Only settings are saved. Files stay in memory.'}
        </small>
      </fieldset>
    </div>
  );
}
