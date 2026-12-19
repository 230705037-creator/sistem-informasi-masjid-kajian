import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";

const KEY_LENGTH = 64;

function deriveKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, KEY_LENGTH, (error, key) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(key);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const key = await deriveKey(password, salt);
  return `scrypt$${salt}$${key.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  if (password.length > 128) return false;

  const [algorithm, salt, hash, extra] = storedHash.split("$");
  if (algorithm !== "scrypt" || !salt || !hash || extra !== undefined) {
    const stored = Buffer.from(storedHash);
    const supplied = Buffer.from(password);
    return (
      stored.length === supplied.length && timingSafeEqual(stored, supplied)
    );
  }

  if (!/^[0-9a-f]{32}$/i.test(salt) || !/^[0-9a-f]{128}$/i.test(hash)) {
    return false;
  }

  const expected = Buffer.from(hash, "hex");
  const actual = await deriveKey(password, salt);
  return timingSafeEqual(actual, expected);
}
