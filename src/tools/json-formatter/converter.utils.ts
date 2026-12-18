import Papa from 'papaparse';
import { parse, stringify } from 'yaml';

export type DataFormat = 'json' | 'csv' | 'yaml' | 'text';

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

/* =========================
   Parse Input
========================= */

function parseInput(
  input: string,
  format: DataFormat
): unknown {
  switch (format) {
    case 'json':
      return JSON.parse(input);

    case 'csv': {
      const result = Papa.parse<Record<string, string>>(input, {
        header: true,
        delimiter: ',',
        skipEmptyLines: 'greedy',
      });

      if (result.errors.length > 0) {
        throw new Error(result.errors[0].message);
      }

      return result.data;
    }

    case 'yaml':
      return parse(input);

    case 'text':
      return input
        .split(/\r?\n/)
        .filter((line) => line.trim() !== '');

    default:
      throw new Error('Unsupported input format.');
  }
}

/* =========================
   CSV Converter
========================= */

function toCsvCell(
  value: unknown
): string | number | boolean {
  if (value === null || value === undefined) {
    return '';
  }

  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  if (
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return value;
  }

  return String(value);
}

function toCsv(data: unknown): string {
  let rows: unknown[] = Array.isArray(data)
    ? data
    : [data];

  // Support API responses containing a single array.
  if (isRecord(data)) {
    const arrays = Object.values(data).filter(
      (value): value is unknown[] => Array.isArray(value)
    );

    if (arrays.length === 1) {
      rows = arrays[0];
    }
  }

  const records = rows.map((row) =>
    isRecord(row) ? row : { value: row }
  );

  const fields = [
    ...new Set(
      records.flatMap((record) => Object.keys(record))
    ),
  ];

  return Papa.unparse(
    {
      fields,
      data: records.map((record) =>
        fields.map((field) => toCsvCell(record[field]))
      ),
    },
    {
      escapeFormulae: true,
    }
  );
}

/* =========================
   Plain Text Converter
========================= */

function toPlainText(
  data: unknown,
  path = ''
): string {
  if (Array.isArray(data)) {
    return data
      .map((value, index) =>
        toPlainText(value, `${path}[${index}]`)
      )
      .join('\n');
  }

  if (isRecord(data)) {
    return Object.entries(data)
      .map(([key, value]) =>
        toPlainText(
          value,
          path ? `${path}.${key}` : key
        )
      )
      .join('\n');
  }

  return path
    ? `${path}: ${String(data)}`
    : String(data);
}

/* =========================
   Generate Output
========================= */

function generateOutput(
  data: unknown,
  format: DataFormat,
  indent: number
): string {
  switch (format) {
    case 'json':
      return JSON.stringify(data, null, indent);

    case 'csv':
      return toCsv(data);

    case 'yaml':
      return stringify(data);

    case 'text':
      return toPlainText(data);

    default:
      throw new Error('Unsupported output format.');
  }
}

/* =========================
   Main Converter
========================= */

export function convertData(
  input: string,
  from: DataFormat,
  to: DataFormat,
  indent = 2
): string {
  if (!input.trim()) {
    return '';
  }

  const data = parseInput(input, from);

  return generateOutput(data, to, indent);
}