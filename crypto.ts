import crypto from "crypto";
import dotenv from "dotenv";
dotenv.config();

const ALGO = "aes-256-cbc";
const KEY  = crypto.scryptSync(process.env.SECRET_KEY || "default_secret", "salt", 32);
const FIXED_IV = Buffer.alloc(16, 0);

export function encryptNom(text: string): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ALGO, KEY, iv);
    let encrypted = cipher.update(text, "utf8", "hex");
    encrypted += cipher.final("hex");
    return iv.toString("hex") + ":" + encrypted;
}

export function decryptNom(hash: string): string {
    const [ivHex, encrypted] = hash.split(":");
    const iv = Buffer.from(ivHex, "hex");
    const decipher = crypto.createDecipheriv(ALGO, KEY, iv);
    let decrypted = decipher.update(encrypted, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
}

export function encryptEmail(email: string): string {
    const cipher = crypto.createCipheriv(ALGO, KEY, FIXED_IV);
    let encrypted = cipher.update(email, "utf8", "hex");
    encrypted += cipher.final("hex");
    return encrypted;
}

export function decryptEmail(hash: string): string {
    const decipher = crypto.createDecipheriv(ALGO, KEY, FIXED_IV);
    let decrypted = decipher.update(hash, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
}