import { Auth, customFetch, type AuthConfig } from "@auth/core"
import { describe, expect, mock, test } from "bun:test"

void mock.module("server-only", () => ({}))
const { DiscordSignInProvider } = await import("./discord")

const origin = "https://raidhub.io"

const discord = (async (input: RequestInfo | URL) => {
    const url = input instanceof Request ? input.url : input.toString()
    return Response.json(
        url.endsWith("/oauth2/token")
            ? { access_token: "token", token_type: "bearer", scope: "identify" }
            : { id: "1", username: "guardian", discriminator: "0", avatar: null }
    )
}) as typeof fetch

const cookies = (res: Response) =>
    res.headers
        .getSetCookie()
        .map(cookie => cookie.split(";")[0])
        .join("; ")

describe("DiscordSignInProvider", () => {
    test("signs in when Discord names itself as issuer on the callback", async () => {
        const errors: Error[] = []
        const config: AuthConfig = {
            basePath: "/api/auth",
            secret: "test-secret",
            trustHost: true,
            logger: { error: error => void errors.push(error) },
            providers: [
                {
                    ...DiscordSignInProvider({ clientId: "id", clientSecret: "secret" }),
                    [customFetch]: discord
                }
            ]
        }
        const csrf = await Auth(new Request(`${origin}/api/auth/csrf`), config)
        const { csrfToken } = (await csrf.json()) as { csrfToken: string }
        const started = await Auth(
            new Request(`${origin}/api/auth/signin/discord`, {
                method: "POST",
                headers: { cookie: cookies(csrf) },
                body: new URLSearchParams({ csrfToken })
            }),
            config
        )
        const query = new URLSearchParams({ code: "abc", iss: "https://discord.com" })

        const res = await Auth(
            new Request(`${origin}/api/auth/callback/discord?${query.toString()}`, {
                headers: { cookie: cookies(started) }
            }),
            config
        )

        expect(errors.map(error => (error.cause as { err?: Error })?.err?.message)).toEqual([])
        expect(res.headers.get("location")).toBe(origin)
    })
})
