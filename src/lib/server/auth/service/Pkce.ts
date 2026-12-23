import { Base64Url } from "./Base64Url"

export class Pkce {
    private constructor(
        readonly verifier: string,
        readonly challenge: string
    ) {}

    static async create() {
        const verifier = Base64Url.encode(crypto.getRandomValues(new Uint8Array(32)))
        return new Pkce(verifier, await Pkce.challengeFor(verifier))
    }

    static async challengeFor(verifier: string) {
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))
        return Base64Url.encode(new Uint8Array(digest))
    }
}
