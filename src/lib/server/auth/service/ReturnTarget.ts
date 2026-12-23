export class ReturnTarget {
    /** Only same-origin paths are allowed, so a crafted callbackUrl cannot bounce a user off-site. */
    static resolve(candidate: string | null | undefined, origin: string) {
        if (!candidate) return "/"
        try {
            const url = new URL(candidate, origin)
            if (url.origin !== origin) return "/"
            return `${url.pathname}${url.search}${url.hash}`
        } catch {
            return "/"
        }
    }
}
