export class Base64Url {
    static encode(bytes: Uint8Array) {
        let binary = ""
        for (const byte of bytes) binary += String.fromCharCode(byte)
        return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
    }

    static decode(value: string) {
        const padded = value.replace(/-/g, "+").replace(/_/g, "/")
        const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4))
        return Uint8Array.from(binary, char => char.charCodeAt(0))
    }
}
