export type TimestampUnit = 'seconds' | 'milliseconds';

export type Timezone = 'utc' | 'local';

export function timestampToDate(
  input: string,
  unit: TimestampUnit
): Date {
  if (!/^-?\d+$/.test(input.trim())) {
    throw new Error('Invalid timestamp.');
  }

  const value = Number(input);

  if (!Number.isSafeInteger(value)) {
    throw new Error('Timestamp is out of range.');
  }

  const milliseconds =
    unit === 'seconds'
      ? value * 1000
      : value;

  const date = new Date(milliseconds);

  if (Number.isNaN(date.getTime())) {
    throw new Error('Invalid timestamp.');
  }

  return date;
}

export function dateToTimestamp(
  input: string,
  timezone: Timezone
): number {
  const date = new Date(
    timezone === 'utc'
      ? `${input}Z`
      : input
  );

  if (Number.isNaN(date.getTime())) {
    throw new Error('Invalid date.');
  }

  return date.getTime();
}

export function getUnixSeconds(
  milliseconds: number
): number {
  return Math.floor(milliseconds / 1000);
}

export function formatDate(date: Date): string {
  return [
    `ISO 8601: ${date.toISOString()}`,
    `UTC: ${date.toUTCString()}`,
    `Local: ${date.toLocaleString()}`,
  ].join('\n\n');
}