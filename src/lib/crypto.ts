import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  hkdfSync,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

/**
 * Evaluators and brands send us their TMS key once, and later messages need it again.
 * So we store it, but only encrypted (AES-256-GCM), plus a hash to look it up by.
 */

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

/**
 * A signature that nobody else can make. Every purpose has its own key, made from the app's one secret,
 * so a signature for one thing can never be used for another.
 */
export function sign(text: string, purpose: string, secretBase64: string): string {
  const key = Buffer.from(hkdfSync("sha256", Buffer.from(secretBase64, "base64"), "", purpose, 32));
  return createHmac("sha256", key).update(text).digest("base64url");
}

/** Compares two secrets without the time it takes telling how much of a guess was right. */
export function sameSecret(a: string, b: string): boolean {
  return timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)));
}

export function encrypt(plain: string, keyBase64: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(keyBase64, "base64"), iv);
  const body = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return ["v1", iv, cipher.getAuthTag(), body]
    .map((part) => (typeof part === "string" ? part : part.toString("base64url")))
    .join(".");
}

export function decrypt(sealed: string, keyBase64: string): string {
  const [version, iv, tag, body] = sealed.split(".");
  if (version !== "v1" || !iv || !tag || !body) throw new Error("Unknown encrypted value format");
  const decipher = createDecipheriv(
    "aes-256-gcm",
    Buffer.from(keyBase64, "base64"),
    Buffer.from(iv, "base64url"),
  );
  // GCM checks this tag, so a changed or truncated value fails instead of decrypting to rubbish.
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return decipher.update(Buffer.from(body, "base64url"), undefined, "utf8") + decipher.final("utf8");
}
