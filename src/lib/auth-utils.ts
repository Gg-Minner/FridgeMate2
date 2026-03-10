import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

/** Generate a new salt for password hashing. */
export function generateSalt(): string {
  return bcrypt.genSaltSync(SALT_ROUNDS);
}

/** Hash a password with the given salt. */
export async function hashPassword(password: string, salt: string): Promise<string> {
  return bcrypt.hash(password, salt);
}
