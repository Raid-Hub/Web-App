import DiscordProvider, { type DiscordProfile } from "next-auth/providers/discord"
import "server-only"
import { saferFetch } from "~/lib/server/saferFetch"

export function DiscordSignInProvider(credentials: { clientId: string; clientSecret: string }) {
    return DiscordProvider({
        ...credentials,
        // Discord names itself on the callback, and Auth.js rejects a name it was not told to expect
        issuer: "https://discord.com",
        // removes the email scope
        authorization: "https://discord.com/api/oauth2/authorize?scope=identify"
    })
}

export async function getDiscordProfile(access_token: string) {
    const res = await saferFetch("https://discord.com/api/users/@me", {
        headers: {
            Authorization: `Bearer ${access_token}`
        }
    })
    const data = (await res.json()) as DiscordProfile
    if (res.ok) {
        return data
    } else {
        throw data
    }
}
