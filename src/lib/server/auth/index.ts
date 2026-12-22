import "server-only"

import { cookies } from "next/headers"
import { type Session } from "~/lib/auth/session"
import { reactRequestDedupe } from "~/lib/react-cache"
import { AuthServiceSessions } from "./service/AuthServiceSessions"

// We cache the session for each request to avoid unnecessary database calls
export const getServerSession = reactRequestDedupe(async (): Promise<Session | null> => {
    // Reading cookies first opts the caller out of prerendering, so the auth config is never
    // read at build time.
    const cookieStore = await cookies()
    const { session } = await AuthServiceSessions.fromEnv().resolve(cookieStore, {
        refresh: false
    })
    return session
})
