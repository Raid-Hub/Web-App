import { withRetries } from "./retry"

const retriableErrorCauseStrings = [
    "socket disconnected before secure TLS connection was established",
    "connect ETIMEDOUT",
    "other side closed",
    "write EPIPE",
    "read ECONNRESET",
    "ECONNRESET",
    "fetch failed",
    "network error",
    "Connection terminated unexpectedly",
    "HTTP status 502",
    "HTTP status 503",
    "HTTP status 504"
]

const retriableHttpStatuses = new Set([502, 503, 504])

function collectErrorMessages(err: unknown): string[] {
    const messages: string[] = []
    let current: unknown = err

    while (current instanceof Error) {
        messages.push(current.message)
        current = current.cause
    }

    return messages
}

function isRetriableFetchError(err: unknown): boolean {
    return collectErrorMessages(err).some(message =>
        retriableErrorCauseStrings.some(str => message.includes(str))
    )
}

// A consumed Request body cannot be replayed, so each Request is buffered once and rebuilt per attempt.
const bufferedRequestBodies = new WeakMap<Request, ArrayBuffer>()

const fetchWithBodyClone: typeof fetch = async (request, options) => {
    if (request instanceof Request) {
        if (request.body == null) {
            return fetch(request, options)
        }
        const existing = bufferedRequestBodies.get(request)
        if (existing) {
            const r = new Request(request, { body: existing })
            return fetch(r, options)
        }
        if (!request.bodyUsed) {
            try {
                const buf = await request.arrayBuffer()
                bufferedRequestBodies.set(request, buf)
                const r = new Request(request, { body: buf })
                return fetch(r, options)
            } catch (err) {
                throw new Error(
                    "Failed to buffer Request body for retry; ensure the request body is readable (ArrayBuffer/Uint8Array/string) or avoid sending a consumed stream.",
                    { cause: err }
                )
            }
        }
        throw new TypeError(
            "Request body already used and cannot be retried. Provide a clonable body (string/Buffer/Uint8Array) or buffer the body before calling saferFetch."
        )
    }
    return fetch(request, options)
}

async function fetchWithRetriableStatuses(
    request: RequestInfo | URL,
    options?: RequestInit
): Promise<Response> {
    const response = await fetchWithBodyClone(request, options)

    if (retriableHttpStatuses.has(response.status)) {
        throw new Error(`Server returned HTTP status ${response.status}`)
    }

    return response
}

export const saferFetch = withRetries(
    {
        maxAttempts: 5,
        // 6.5 seconds in all, long enough to outlast an API restart and inside the page read deadline
        backoff: attempt => Math.min(500 * 2 ** (attempt - 1), 3000),
        retryOn: isRetriableFetchError
    },
    fetchWithRetriableStatuses
)

/**
 * One deadline across every attempt, so a page read fails on its own before the 10 second function
 * limit. Only for idempotent reads; writes keep saferFetch so a slow one is never cut off midway.
 */
export const withDeadline = (fetchFn: typeof fetch, timeoutMs: number) =>
    ((request: RequestInfo | URL, options?: RequestInit) =>
        fetchFn(request, { ...options, signal: AbortSignal.timeout(timeoutMs) })) as typeof fetch

export const pageReadFetch = withDeadline(saferFetch, 8000)
