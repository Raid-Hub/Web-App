import "server-only"

import { cookies } from "next/headers"
import { type Session } from "~/lib/auth/session"
import { reactRequestDedupe } from "~/lib/react-cache"
import { AuthServiceSessions } from "./service/AuthServiceSessions"

// We cache the session for each request to avoid unnecessary database calls
export const getServerSession = reactRequestDedupe(async (): Promise<Session | null> => {
    const { session } = await AuthServiceSessions.fromEnv().resolve(await cookies(), {
        refresh: false
    })
    return session
})
