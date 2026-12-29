import { describe, expect, mock, test } from "bun:test"

void mock.module("server-only", () => ({}))
const { YouTubeChannels } = await import("./YouTubeChannels")

const answering = (body: string, status = 200) =>
    new YouTubeChannels((async () => new Response(body, { status })) as typeof fetch)

const id = "UCabc_DEF-12345678901234"

describe("YouTubeChannels.name", () => {
    test("reads the channel's name from its feed, not a video's title", async () => {
        const feed = `<feed><title>Ai &amp; Raiders</title><entry><title>A video</title></entry></feed>`

        expect(await answering(feed).name(id)).toBe("Ai & Raiders")
    })

    test("is null for a channel YouTube does not have", async () => {
        expect(await answering("Not Found", 404).name(id)).toBeNull()
    })

    // An outage must not read as a channel that does not exist
    test("throws when YouTube cannot answer", async () => {
        expect(answering("Server Error", 500).name(id)).rejects.toThrow()
    })
})
