export class ReturnTarget {
    /** Only same-origin paths are allowed, so a crafted callbackUrl cannot bounce a user off-site. */
    static resolve(candidate: string | null | undefined, origin: string) {
        if (!candidate) return "/"
        try {
            const url = new URL(candidate, origin)
            // A path such as /.//host resolves here as //host, which leaves the site when resolved again
            if (url.origin !== origin || url.pathname.startsWith("//")) return "/"
            return `${url.pathname}${url.search}${url.hash}`
        } catch {
            return "/"
        }
    }
}
