import { afterEach, describe, expect, jest, test } from "bun:test"
import { createServer } from "node:http"
import { saferFetch, withDeadline } from "./saferFetch"

const servers: ReturnType<typeof createServer>[] = []

afterEach(() => {
    servers.splice(0).forEach(server => {
        server.closeAllConnections()
        server.close()
    })
})

describe("withDeadline", () => {
    test("a hung upstream fails the read once, without being retried past the deadline", async () => {
        let calls = 0
        const server = createServer(() => {
            calls++
        })
        servers.push(server)
        await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve))
        const address = server.address()
        if (!address || typeof address === "string") {
            throw new Error("Expected the test server to listen on a TCP port")
        }

        const read = withDeadline(saferFetch, 100)(`http://127.0.0.1:${address.port}/test`)

        const outcome = await read.then(
            () => "resolved",
            () => "rejected"
        )

        expect(outcome).toBe("rejected")
        expect(calls).toBe(1)
    })
})

describe("saferFetch", () => {
    const realFetch = globalThis.fetch

    afterEach(() => {
        globalThis.fetch = realFetch
        jest.useRealTimers()
    })

    // The API is one process, so a restart answers 502 until it is listening again
    test("succeeds when the upstream is back within the length of an API restart", async () => {
        jest.useFakeTimers({ now: 0 })
        globalThis.fetch = (async () =>
            new Response(null, { status: Date.now() < 5600 ? 502 : 200 })) as typeof fetch
        let outcome: number | string | undefined

        void saferFetch("https://api.example.com/instance/1").then(
            response => (outcome = response.status),
            () => (outcome = "gave up")
        )
        while (outcome === undefined) {
            await new Promise(resolve => setImmediate(resolve))
            jest.advanceTimersByTime(100)
        }

        expect(outcome).toBe(200)
    })
})
