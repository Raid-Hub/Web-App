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
    "timeout",
    "Connection terminated unexpectedly",
    "HTTP status 502",
    "HTTP status 503",
    "HTTP status 504"
]

const retriableHttpStatuses = new Set([502, 503, 504])
const fetchTimeoutMs = 1500

function collectErrorMessages(err: unknown): string[] {
    const messages: string[] = []
    let current: unknown = err

    while (current instanceof Error) {
        messages.push(current.message, current.name)
        current = current.cause
    }

    return messages
}

function isRetriableFetchError(err: unknown): boolean {
    return collectErrorMessages(err).some(message =>
        retriableErrorCauseStrings.some(str => message.toLowerCase().includes(str.toLowerCase()))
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
    const timeoutSignal = AbortSignal.timeout(fetchTimeoutMs)
    const signals = [
        options?.signal,
        request instanceof Request ? request.signal : undefined,
        timeoutSignal
    ].filter((signal): signal is AbortSignal => signal !== undefined && signal !== null)
    const combinedSignal = (
        AbortSignal as typeof AbortSignal & {
            any(signals: AbortSignal[]): AbortSignal
        }
    ).any(signals)
    const response = await fetchWithBodyClone(request, {
        ...options,
        signal: combinedSignal
    })

    if (retriableHttpStatuses.has(response.status)) {
        throw new Error(`Server returned HTTP status ${response.status}`)
    }

    return response
}

export const saferFetch = withRetries(
    {
        maxAttempts: 5,
        backoff: attempt => attempt ** 2 * 5,
        retryOn: isRetriableFetchError
    },
    fetchWithRetriableStatuses
)
