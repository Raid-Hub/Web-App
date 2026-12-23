/** The DIM loadout links a profile owner may attach to a tag; every other URL is refused. */
export class DimLoadoutLink {
    static readonly MAX_LENGTH = 4096

    private static readonly SHARE_HOST = "dim.gg"
    private static readonly APP_HOST = "app.destinyitemmanager.com"
    private static readonly SHARE_PATH = /^\/[a-z0-9]{7,32}(?:\/[A-Za-z0-9._~%-]{1,100})?\/?$/
    private static readonly APP_PATH = /^(?:\/\d{1,20}\/d2)?\/loadouts$/

    /** Returns the canonical https URL, or null unless the value is a DIM share link on an official host. Running it on its own output returns the same URL. */
    static normalize(raw: string): string | null {
        const value = raw.trim()
        if (value.length > DimLoadoutLink.MAX_LENGTH) return null

        let url: URL
        try {
            url = new URL(value)
        } catch {
            return null
        }
        if (url.protocol !== "https:" || url.username || url.password || url.port) return null

        let normalized: string
        if (url.hostname === DimLoadoutLink.SHARE_HOST) {
            if (!DimLoadoutLink.SHARE_PATH.test(url.pathname)) return null
            normalized = `https://${DimLoadoutLink.SHARE_HOST}${url.pathname.replace(/\/$/, "")}`
        } else if (url.hostname === DimLoadoutLink.APP_HOST) {
            const loadout = url.searchParams.get("loadout")
            if (!loadout || !DimLoadoutLink.APP_PATH.test(url.pathname)) return null
            normalized = `https://${DimLoadoutLink.APP_HOST}${url.pathname}?loadout=${encodeURIComponent(loadout)}`
        } else {
            return null
        }

        return normalized.length > DimLoadoutLink.MAX_LENGTH ? null : normalized
    }
}
