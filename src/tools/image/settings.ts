export const formats = ['WebP', 'PNG', 'JPEG', 'SVG', 'BMP', 'PDF'] as const;
export type Format = (typeof formats)[number];
export type Options = {
  format: Format;
  quality: number;
  trace: boolean;
  scale: number;
};
export type Scope = 'session' | 'local' | 'off';
const key = 'bytebox.image.v1';
const defaults: Options = {
  format: 'WebP',
  quality: 90,
  trace: false,
  scale: 1,
};

export function readSettings(): { options: Options; scope: Scope } {
  for (const scope of ['session', 'local'] as const) {
    try {
      const value = (scope === 'local' ? localStorage : sessionStorage).getItem(
        key,
      );
      if (!value) continue;
      const v = JSON.parse(value);
      if (
        formats.includes(v.format) &&
        Number.isInteger(v.quality) &&
        v.quality >= 10 &&
        v.quality <= 100 &&
        typeof v.trace === 'boolean' &&
        [0.25, 0.5, 1, 2].includes(v.scale)
      ) {
        return {
          scope,
          options: {
            format: v.format,
            quality: v.quality,
            trace: v.trace,
            scale: v.scale,
          },
        };
      }
    } catch {
      /* Restricted or malformed storage. */
    }
  }
  return { scope: 'session', options: defaults };
}

export function saveSettings(scope: Scope, options: Options) {
  for (const which of ['session', 'local']) {
    try {
      const store = which === 'session' ? sessionStorage : localStorage;
      if (scope === which) store.setItem(key, JSON.stringify(options));
      else store.removeItem(key);
    } catch {
      return false;
    }
  }
  return true;
}
