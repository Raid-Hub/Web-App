import { headers } from "next/headers"
import "server-only"

/**
 * For a layout above a loading boundary. A full page load waits for the check, so the response can
 * still be a 404 or a redirect. A client navigation has no status to set and must not wait, so it
 * shows the skeleton at once and leaves the same outcome to the page.
 */
export const blockDocumentResponse = async (check: () => Promise<unknown>) => {
    // Browsers send "empty" for the router's fetches. Crawlers may send nothing at all.
    if ((await headers()).get("sec-fetch-dest") !== "empty") {
        await check()
    }
}
