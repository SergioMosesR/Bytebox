import { md5 } from 'js-md5';

export type HashAlgorithm =
  | 'MD5'
  | 'SHA-1'
  | 'SHA-256'
  | 'SHA-384'
  | 'SHA-512';

export async function generateHash(
  input: string,
  algorithm: HashAlgorithm
): Promise<string> {
  if (algorithm === 'MD5') {
    return md5(input);
  }

  const data = new TextEncoder().encode(input);

  const hashBuffer = await crypto.subtle.digest(
    algorithm,
    data
  );

  const hashArray = Array.from(
    new Uint8Array(hashBuffer)
  );

  return hashArray
    .map((byte) =>
      byte.toString(16).padStart(2, '0')
    )
    .join('');
}