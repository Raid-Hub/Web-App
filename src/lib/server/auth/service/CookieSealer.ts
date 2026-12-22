import { type z } from "zod"
import { Base64Url } from "./Base64Url"

const IV_BYTES = 12

/**
 * Encrypts and authenticates a JSON payload for storage in a cookie. The key is derived from the
 * app secret with a fixed label so it cannot decrypt anything Auth.js produced with the same secret.
 */
export class CookieSealer {
    private key: Promise<CryptoKey>

    constructor(secret: string) {
        this.key = crypto.subtle
            .digest("SHA-256", new TextEncoder().encode(`raidhub-new-auth:${secret}`))
            .then(raw =>
                crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"])
            )
    }

    async seal(payload: unknown) {
        const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES))
        const ciphertext = await crypto.subtle.encrypt(
            { name: "AES-GCM", iv },
            await this.key,
            new TextEncoder().encode(JSON.stringify(payload))
        )
        const sealed = new Uint8Array(IV_BYTES + ciphertext.byteLength)
        sealed.set(iv)
        sealed.set(new Uint8Array(ciphertext), IV_BYTES)
        return Base64Url.encode(sealed)
    }

    async unseal<T>(value: string, schema: z.ZodType<T>): Promise<T | null> {
        try {
            const sealed = Base64Url.decode(value)
            const plaintext = await crypto.subtle.decrypt(
                { name: "AES-GCM", iv: sealed.slice(0, IV_BYTES) },
                await this.key,
                sealed.slice(IV_BYTES)
            )
            const parsed = schema.safeParse(JSON.parse(new TextDecoder().decode(plaintext)))
            return parsed.success ? parsed.data : null
        } catch {
            return null
        }
    }
}
