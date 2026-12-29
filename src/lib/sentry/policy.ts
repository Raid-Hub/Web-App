import type { ErrorEvent, EventHint } from "@sentry/nextjs"
import { BungieHTMLError, BungiePlatformError } from "~/models/BungieAPIError"
import BaseBungieClient from "~/services/bungie/BungieClient"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import type { RaidHubErrorCode } from "~/services/raidhub/types"
import { classifyAuthError } from "./context"
import { isBrowserExtensionError, isBrowserExtensionUrl } from "./extension"
import { isOptionalBungieQueryKey } from "./react-query"
import type { SentryQueryMeta } from "./types"

/**
 * Central Sentry capture policy.
 *
 * Prefer fixing root causes in app code over adding skip rules here.
 * Skip rules are for known non-actionable noise (env, handled API codes, optional probes).
 *
 * Layers:
 * - `shared-options.ts` — NEXT_NOT_FOUND / NEXT_REDIRECT only (App Router control flow)
 * - `shouldDropClientEvent` — global unhandled-rejection handler (no app stack)
 * - `shouldSkipCapture` — captureClientException / captureServerException
 * - `shouldSkipReactQueryCapture` / `shouldSkipTrpcCapture` — transport-specific rules
 */

/** RaidHub API codes already handled in UI — dedupe react-query/tRPC noise. */
const HANDLED_RAIDHUB_ERROR_CODES = new Set<RaidHubErrorCode>([
    "ApiKeyError",
    "PlayerNotFoundError",
    "PlayerPrivateProfileError",
    "PlayerProtectedResourceError",
    "InstanceNotFoundError",
    "PGCRNotFoundError",
    "PlayerNotOnLeaderboardError",
    "PlayerNotInInstance",
    "RaidNotFoundError",
    "PantheonVersionNotFoundError",
    "InvalidActivityVersionComboError",
    "ClanNotFoundError",
    "InsufficientPermissionsError",
    "PathValidationError",
    "QueryValidationError",
    "BodyValidationError",
    "BungieServiceOffline",
    "InternalServerError",
    "ServiceUnavailableError"
])

const HANDLED_TRPC_ERROR_CODES = new Set(["NOT_FOUND", "UNAUTHORIZED", "FORBIDDEN", "BAD_REQUEST"])

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
        const parts = [error.message]
        if (error.cause instanceof Error) {
            parts.push(error.cause.message)
        }
        return parts.join(" ")
    }

    return typeof error === "string" ? error : String(error)
}

function isBenignClientAbort(error: unknown): boolean {
    let current: unknown = error
    for (let depth = 0; depth < 5 && current; depth++) {
        if (current instanceof DOMException && current.name === "AbortError") {
            return true
        }

        if (current instanceof Error && current.name === "AbortError") {
            return true
        }

        current = current instanceof Error ? current.cause : undefined
    }

    const message = getErrorMessage(error)
    return (
        message.includes("AbortError") &&
        (message.includes("Database deleted") ||
            message.includes("signal is aborted") ||
            message.includes("operation was aborted") ||
            message.includes("This operation was aborted"))
    )
}

function isBenignServerFetchAbort(error: unknown): boolean {
    const message = getErrorMessage(error)
    return (
        message.includes("Operation failed after") &&
        message.includes("attempt") &&
        isBenignClientAbort(error)
    )
}

function isBenignClientStorageError(error: unknown): boolean {
    const message = getErrorMessage(error)
    const name = error instanceof Error ? error.name : ""

    return (
        name === "DatabaseClosedError" ||
        name === "SecurityError" ||
        name === "InvalidStateError" ||
        name === "MissingAPIError" ||
        message.includes("OpenFailedError") ||
        message.includes("Database deleted by request of the user") ||
        message.includes("Connection to Indexed Database server lost") ||
        message.includes("DatabaseClosedError") ||
        message.includes("invalid security context") ||
        message.includes("IDBTransaction") ||
        message.includes("The operation is insecure") ||
        message.includes("IndexedDB API missing") ||
        message.includes("Can't find variable: indexedDB") ||
        message.includes("indexedDB is not defined") ||
        (name === "BulkError" && message.includes("bulkPut()")) ||
        message.includes("Destiny manifest update failed") ||
        message.includes("Attempt to delete range from database without an in-progress transaction")
    )
}

function isBenignDataCloneError(error: unknown): boolean {
    if (error instanceof DOMException && error.name === "DataCloneError") {
        return true
    }

    return error instanceof Error && error.name === "DataCloneError"
}

function isBenignDomMutationError(error: unknown): boolean {
    const message = getErrorMessage(error)
    const name =
        error instanceof DOMException ? error.name : error instanceof Error ? error.name : ""

    return (
        (name === "NotFoundError" &&
            (message.includes("removeChild") ||
                message.includes("The object can not be found here") ||
                isBenignInsertBeforeNotFoundError(name, message))) ||
        (name === "TypeError" &&
            (message.includes("parentNode") || message.includes("parallelRoutes.get")))
    )
}

function isBenignInsertBeforeNotFoundError(name: string, message: string): boolean {
    return (
        name === "NotFoundError" &&
        message.includes("insertBefore") &&
        message.includes("not a child of this node")
    )
}

function isBenignRscStreamError(error: unknown): boolean {
    const message = getErrorMessage(error)
    return (
        message.includes("Connection closed") ||
        message.includes("An error occurred in the Server Components render")
    )
}

function isOpaqueMinifiedError(error: unknown): boolean {
    if (!(error instanceof Error)) {
        return false
    }

    const message = error.message.trim()
    return message.length > 0 && message.length <= 3 && !error.stack
}

function isExtensionInjectedError(error: unknown): boolean {
    const message = getErrorMessage(error)
    return (
        /_0x[0-9a-f]+/i.test(message) ||
        message.includes("Can't find variable: CONFIG") ||
        message.includes("Can't find variable: currentInset") ||
        message.includes("pageHiddenToOthersPage") ||
        message.includes("runtime.sendMessage()") ||
        message.includes("Tab not found") ||
        message === "CONFIG is not defined" ||
        message === "currentInset is not defined"
    )
}

function isBungieHtmlAuthError(error: unknown): boolean {
    return error instanceof BungieHTMLError && error.status === 401
}

function isBenignMediaPlaybackError(error: unknown): boolean {
    const message = getErrorMessage(error)
    const name = error instanceof Error ? error.name : ""

    return (
        name === "NotAllowedError" &&
        message.includes("play method is not allowed by the user agent")
    )
}

function isExpectedBungiePlatformError(error: unknown): boolean {
    return (
        error instanceof BungiePlatformError &&
        BaseBungieClient.ExpectedErrorCodes.has(error.ErrorCode)
    )
}

function isTransientTrpcHtmlError(error: unknown): boolean {
    const message = getErrorMessage(error)
    return message.includes("Unexpected token '<'") || message.includes("<!DOCTYPE")
}

function isTransientBungieHtmlError(error: unknown): boolean {
    return (
        error instanceof BungieHTMLError && BaseBungieClient.TransientHttpStatuses.has(error.status)
    )
}

/** Turso/libSQL blips — retried via saferFetch; still skip if all attempts fail. */
function isTransientTursoPrismaError(error: unknown): boolean {
    const message = getErrorMessage(error)
    return (
        message.includes("SERVER_ERROR") &&
        (message.includes("HTTP status 502") ||
            message.includes("HTTP status 503") ||
            message.includes("HTTP status 504"))
    )
}

/** Client fetch failures that often succeed on retry (offline blip, tab sleep, CDN hiccup). */
export function isRetriableNetworkError(error: unknown): boolean {
    const message = getErrorMessage(error)

    if (
        !(error instanceof TypeError) &&
        !message.includes("Failed to fetch") &&
        !message.includes("Load failed")
    ) {
        return false
    }

    return (
        message === "Load failed" ||
        message === "Failed to fetch" ||
        message.includes("Failed to fetch (") ||
        message.includes("Load failed (") ||
        message.includes("NetworkError") ||
        message.includes("network error")
    )
}

function getEventErrorText(event: ErrorEvent): string {
    return (
        event.exception?.values
            ?.map(value => [value.type, value.value].filter(Boolean).join(": "))
            .join(" ") ?? ""
    )
}

function eventHasAppStackFrame(event: ErrorEvent): boolean {
    return (
        event.exception?.values?.some(value =>
            value.stacktrace?.frames?.some(
                frame => typeof frame.filename === "string" && frame.filename.includes("/src/")
            )
        ) ?? false
    )
}

/**
 * True when the event's stack frames come only from browser-extension scripts.
 * The Next.js SDK rewrites frame filenames (e.g. `chrome-extension://<id>/x.js` → `app:///x.js`),
 * so `abs_path` and the original exception's raw stack are checked as well.
 */
function isBrowserExtensionEvent(event: ErrorEvent, hint?: EventHint): boolean {
    if (isBrowserExtensionError(hint?.originalException)) {
        return true
    }

    const frames = event.exception?.values?.flatMap(value => value.stacktrace?.frames ?? []) ?? []
    if (frames.length === 0) {
        return false
    }

    return frames.every(frame => isBrowserExtensionUrl(frame.abs_path ?? frame.filename))
}

/** Shared skip rules for explicit capture paths (tRPC link, global-error, server). */
export function shouldSkipCapture(error: unknown): boolean {
    if (isBenignClientAbort(error)) {
        return true
    }

    if (isBenignServerFetchAbort(error)) {
        return true
    }

    if (isBenignClientStorageError(error)) {
        return true
    }

    if (isBenignDataCloneError(error)) {
        return true
    }

    if (isBenignDomMutationError(error)) {
        return true
    }

    if (isBenignRscStreamError(error)) {
        return true
    }

    if (isOpaqueMinifiedError(error)) {
        return true
    }

    if (isExtensionInjectedError(error)) {
        return true
    }

    if (isBungieHtmlAuthError(error)) {
        return true
    }

    if (isBenignMediaPlaybackError(error)) {
        return true
    }

    if (isExpectedBungiePlatformError(error)) {
        return true
    }

    if (isTransientBungieHtmlError(error)) {
        return true
    }

    if (isTransientTrpcHtmlError(error)) {
        return true
    }

    if (isTransientTursoPrismaError(error)) {
        return true
    }

    if (error instanceof RaidHubError && HANDLED_RAIDHUB_ERROR_CODES.has(error.errorCode)) {
        return true
    }

    if (error && typeof error === "object" && "data" in error) {
        const code = (error as { data?: { code?: string } }).data?.code
        if (code && HANDLED_TRPC_ERROR_CODES.has(code)) {
            return true
        }
    }

    return false
}

/** tRPC client — connectivity blips while offline or on bad networks. */
export function shouldSkipTrpcCapture(error: unknown): boolean {
    return shouldSkipCapture(error) || isRetriableNetworkError(error)
}

export function shouldSkipReactQueryCapture(
    error: unknown,
    query: {
        queryKey: unknown
        state: { data: unknown }
        meta?: SentryQueryMeta
    }
): boolean {
    if (shouldSkipCapture(error)) {
        return true
    }

    if (query.meta?.sentryCapture === false) {
        return true
    }

    if (isOptionalBungieQueryKey(query.queryKey)) {
        return true
    }

    // Refetch failed but stale data is still shown — user-visible state is fine.
    return isRetriableNetworkError(error) && query.state.data !== undefined
}

export function shouldSkipMutationCapture(mutation: { meta?: SentryQueryMeta }): boolean {
    return mutation.meta?.sentryCapture === false
}

export function shouldSkipAuthServerCapture(err: {
    name?: string
    message?: string
    cause?: unknown
}): boolean {
    return classifyAuthError(err).tags.auth_error_class === "likely_user_action"
}

/**
 * Global handler path only (Sentry auto-instrumentation, not captureClientException).
 * App-frame errors always pass through so we can fix real bugs.
 */
export function shouldDropClientEvent(event: ErrorEvent, hint?: EventHint): boolean {
    // Errors thrown entirely inside browser-extension scripts are not RaidHub bugs.
    if (isBrowserExtensionEvent(event, hint)) {
        return true
    }

    const text = getEventErrorText(event)

    if (
        text.includes("Database deleted by request of the user") ||
        text.includes("OpenFailedError") ||
        text.includes("Connection to Indexed Database server lost") ||
        text.includes("DatabaseClosedError") ||
        text.includes("invalid security context") ||
        text.includes("The operation is insecure") ||
        text.includes("IndexedDB API missing") ||
        text.includes("Can't find variable: indexedDB") ||
        text.includes("Destiny manifest update failed") ||
        (text.includes("BulkError") && text.includes("bulkPut()"))
    ) {
        return true
    }

    if (text.includes("IDBTransaction") || text.includes("InvalidStateError")) {
        return true
    }

    const hasAppStackFrame = eventHasAppStackFrame(event)

    if (!hasAppStackFrame && text.includes("AbortError")) {
        return true
    }

    if (!hasAppStackFrame && text.includes("Cannot read properties of undefined (reading 'env')")) {
        return true
    }

    if (!hasAppStackFrame && text.includes("Connection closed")) {
        return true
    }

    if (
        text.includes("parallelRoutes.get") ||
        (text.includes("parentNode") && text.includes("TypeError"))
    ) {
        return true
    }

    if (text.includes("An error occurred in the Server Components render")) {
        return true
    }

    if (
        !hasAppStackFrame &&
        (text.includes("runtime.sendMessage()") || text.includes("Tab not found"))
    ) {
        return true
    }

    if (text.includes("BungieHTMLError") && text.includes("401")) {
        return true
    }

    if (text.includes("DataCloneError") || text.includes("The object can not be cloned")) {
        return true
    }

    if (
        !hasAppStackFrame &&
        event.exception?.values?.some(value =>
            isBenignInsertBeforeNotFoundError(value.type ?? "", value.value ?? "")
        )
    ) {
        return true
    }

    if (text.includes("removeChild") || text.includes("The object can not be found here")) {
        return true
    }

    if (
        !hasAppStackFrame &&
        (text.includes("Failed to fetch") ||
            text.includes("Load failed") ||
            text.includes("NetworkError"))
    ) {
        return true
    }

    // Extension / injected script noise (obfuscated identifiers, no app frames).
    if (
        !hasAppStackFrame &&
        (/_0x[0-9a-f]+/i.test(text) ||
            text.includes("Can't find variable: CONFIG") ||
            text.includes("SCDynimacBridge") ||
            text.includes("pageHiddenToOthersPage") ||
            text.includes("Can't find variable: currentInset") ||
            text.includes("CONFIG is not defined") ||
            text.includes("currentInset is not defined") ||
            text.includes("Maximum call stack size exceeded"))
    ) {
        return true
    }

    if (!hasAppStackFrame && /^Error: \S{1,3}$/.test(text.split("\n")[0] ?? "")) {
        return true
    }

    // Minified-chunk parse failures on old browsers / bots (no app frames).
    if (
        !hasAppStackFrame &&
        text.includes("SyntaxError") &&
        text.includes("Unexpected token '{'")
    ) {
        return true
    }

    return false
}
