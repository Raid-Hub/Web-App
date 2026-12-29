import { afterEach, describe, expect, test } from "bun:test"
import { createServer } from "node:http"
import { saferFetch } from "./saferFetch"

const servers: ReturnType<typeof createServer>[] = []

afterEach(async () => {
    await Promise.all(
        servers
            .splice(0)
            .map(
                server =>
                    new Promise<void>((resolve, reject) =>
                        server.close(err => (err ? reject(err) : resolve()))
                    )
            )
    )
})

describe("saferFetch", () => {
    test("retries after an attempt times out", async () => {
        let calls = 0
        const server = createServer((_request, response) => {
            calls++
            if (calls > 1) {
                response.writeHead(204).end()
            }
        })
        servers.push(server)
        await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve))
        const address = server.address()
        if (!address || typeof address === "string") {
            throw new Error("Expected the test server to listen on a TCP port")
        }

        const response = await saferFetch(`http://127.0.0.1:${address.port}/test`)
        expect(response.status).toBe(204)
        expect(calls).toBe(2)
    })
})
