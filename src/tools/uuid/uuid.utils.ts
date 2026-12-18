export function generateUUID(): string {
  return crypto.randomUUID();
}

export function generateUUIDs(count: number): string[] {
  if (
    !Number.isInteger(count) ||
    count < 1 ||
    count > 1000
  ) {
    throw new Error(
      'Quantity must be between 1 and 1000.'
    );
  }

  return Array.from(
    { length: count },
    () => generateUUID()
  );
}