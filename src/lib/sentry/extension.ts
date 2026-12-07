/** URL schemes used by browser-extension scripts injected into the page. */
export const BROWSER_EXTENSION_URL_PATTERNS: RegExp[] = [
    /^chrome-extension:\/\//i,
    /^moz-extension:\/\//i,
    /^safari-web-extension:\/\//i,
    /^safari-extension:\/\//i
]

const EXTENSION_URL_IN_STACK = /(chrome|moz|safari-web|safari)-extension:\/\//i

/** True when a URL points at a browser-extension script. */
export function isBrowserExtensionUrl(url: unknown): boolean {
    return (
        typeof url === "string" && BROWSER_EXTENSION_URL_PATTERNS.some(pattern => pattern.test(url))
    )
}

/**
 * True when every frame of an error stack comes from a browser extension
 * (e.g. `chrome-extension://<id>/executors/200.js`) and none from RaidHub code.
 */
export function isBrowserExtensionStack(stack: unknown): boolean {
    if (typeof stack !== "string" || !EXTENSION_URL_IN_STACK.test(stack)) {
        return false
    }

    const frameLines = stack
        .split("\n")
        .map(line => line.trim())
        .filter(line => line.startsWith("at ") || line.includes("@"))

    if (frameLines.length === 0) {
        return false
    }

    return frameLines.every(line => EXTENSION_URL_IN_STACK.test(line))
}

/** True when an error value (e.g. a promise rejection reason) originated in an extension script. */
export function isBrowserExtensionError(error: unknown): boolean {
    if (!error || typeof error !== "object" || !("stack" in error)) {
        return false
    }

    return isBrowserExtensionStack((error as { stack?: unknown }).stack)
}
