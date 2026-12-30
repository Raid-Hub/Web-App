import { describe, expect, mock, test } from "bun:test"

void mock.module("server-only", () => ({}))
const { YouTubeChannels } = await import("./YouTubeChannels")

const answering = (body: string, status = 200) =>
    new YouTubeChannels((async () => new Response(body, { status })) as typeof fetch)

const id = "UCabc_DEF-12345678901234"

describe("YouTubeChannels.name", () => {
    test("reads the channel's name from its page, not the page title", async () => {
        const page = `<title>Ai &amp; Raiders - YouTube</title><meta property="og:title" content="Ai &amp; Raiders">`

        expect(await answering(page).name(id)).toBe("Ai & Raiders")
    })

    // YouTube answers 200 for a channel it does not have
    test("is null for a channel YouTube does not have", async () => {
        const page = `<script>{"alerts":[{"text":{"simpleText":"This channel does not exist."}}]}</script>`

        expect(await answering(page).name(id)).toBeNull()
    })

    // A block or consent page must not read as a channel that does not exist
    test("throws on a page that names no channel", async () => {
        expect(answering("<title>Before you continue</title>").name(id)).rejects.toThrow()
    })

    test("throws when YouTube cannot answer", async () => {
        expect(answering("Server Error", 500).name(id)).rejects.toThrow()
    })
})
