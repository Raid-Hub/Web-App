export class AuthClient {
    static signIn(options?: { callbackUrl?: string }) {
        const url = new URL("/api/auth/new/login", window.location.origin)
        url.searchParams.set("callbackUrl", options?.callbackUrl ?? window.location.href)
        window.location.href = url.toString()
    }

    static async signOut(options?: { callbackUrl?: string }) {
        const res = await fetch("/api/auth/signout", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({ callbackUrl: options?.callbackUrl ?? window.location.href })
        })
        const data = (await res.json()) as { url?: string }
        window.location.href = data.url ?? "/"
    }
}
