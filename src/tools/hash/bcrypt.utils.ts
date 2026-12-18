import bcrypt from 'bcryptjs';

function validatePassword(password: string): void {
  if (!password.length) {
    throw new Error('Password is required.');
  }

  if (new TextEncoder().encode(password).length > 72) {
    throw new Error(
      'Password must not exceed 72 bytes.'
    );
  }
}

export async function generateBcrypt(
  password: string,
  rounds: number = 10
): Promise<string> {
  validatePassword(password);

  if (
    !Number.isInteger(rounds) ||
    rounds < 10 ||
    rounds > 12
  ) {
    throw new Error('Salt rounds must be between 10 and 12.');
  }

  return bcrypt.hash(password, rounds);
}

export async function verifyBcrypt(
  password: string,
  hash: string
): Promise<boolean> {
  validatePassword(password);

  if (!/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(hash)) {
    throw new Error('Invalid bcrypt hash.');
  }

  const rounds = bcrypt.getRounds(hash);

  if (rounds < 4 || rounds > 12) {
    throw new Error('Unsupported bcrypt cost factor.');
  }

  return bcrypt.compare(password, hash);
}