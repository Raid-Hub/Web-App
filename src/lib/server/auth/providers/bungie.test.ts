import { Auth, type AuthConfig } from "@auth/core"
import { describe, expect, mock, test } from "bun:test"

void mock.module("server-only", () => ({}))
const { default: BungieProvider } = await import("./bungie")

const origin = "https://raidhub.io"

class SignInFlow {
    private readonly config: AuthConfig

    constructor(redirectProxyUrl?: string) {
        this.config = {
            basePath: "/api/auth",
            secret: "test-secret",
            trustHost: true,
            redirectProxyUrl,
            logger: { error: () => undefined },
            providers: [
                BungieProvider({ apiKey: "key", clientId: "43917", clientSecret: "secret" })
            ]
        }
    }

    async start() {
        const csrf = await Auth(new Request(`${origin}/api/auth/csrf`), this.config)
        const { csrfToken } = (await csrf.json()) as { csrfToken: string }
        const res = await Auth(
            new Request(`${origin}/api/auth/signin/bungie`, {
                method: "POST",
                headers: { cookie: SignInFlow.cookies(csrf) },
                body: new URLSearchParams({ csrfToken })
            }),
            this.config
        )
        return {
            state: new URL(res.headers.get("location")!).searchParams.get("state")!,
            cookie: SignInFlow.cookies(res)
        }
    }

    // Bungie reports a denied sign-in here, which Auth.js reaches only once the state check has passed
    async deniedCallback(state: string, cookie: string) {
        const query = new URLSearchParams({ error: "access_denied", state })
        const res = await Auth(
            new Request(`${origin}/api/auth/callback/bungie?${query.toString()}`, {
                headers: { cookie }
            }),
            this.config
        )
        return new URL(res.headers.get("location")!).searchParams.get("error")
    }

    private static cookies(res: Response) {
        return res.headers
            .getSetCookie()
            .map(header => header.split(";")[0])
            .join("; ")
    }
}

describe("Bungie sign-in state", () => {
    // Bungie nests the state twice into its Steam return URL and answers 404 past 2048 characters
    test("is short enough to survive the Steam sign-in round trip", async () => {
        const { state } = await new SignInFlow().start()
        expect(state.length).toBeLessThanOrEqual(64)
    })

    // A deployment that is its own redirect proxy would otherwise try to decrypt the short state
    test.each([undefined, `${origin}/api/auth`])(
        "passes the callback's state check (redirect proxy: %p)",
        async proxy => {
            const flow = new SignInFlow(proxy)
            const { state, cookie } = await flow.start()
            expect(await flow.deniedCallback(state, cookie)).toBe("OAuthCallbackError")
        }
    )

    test("rejects a callback carrying a different state", async () => {
        const flow = new SignInFlow()
        const { cookie } = await flow.start()
        expect(await flow.deniedCallback("forged", cookie)).not.toBe("OAuthCallbackError")
    })
})
