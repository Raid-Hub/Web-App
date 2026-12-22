"use client"

import { SessionProvider, signOut } from "next-auth/react"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { SentryUserSync } from "~/components/providers/SentryUserSync"
import { useSession } from "~/hooks/app/useSession"
import { useBungieClient } from "./BungieClientProvider"

/**
 * The session is never read in the root layout, because reading cookies or headers there makes
 * every route dynamic. The provider is left without a session so it fetches one client-side,
 * and routes that need the session on the server call getServerSession() themselves.
 */
export const ClientSessionManager = (props: { children: ReactNode }) => {
    const [sessionRefetchInterval, setSessionRefetchInterval] = useState(0)

    return (
        <SessionProvider
            refetchInterval={sessionRefetchInterval / 1000}
            refetchOnWindowFocus={false}
            refetchWhenOffline={false}>
            <SentryUserSync />
            <TokenManager setNextRefetch={setSessionRefetchInterval} />
            {props.children}
        </SessionProvider>
    )
}

const TokenManager = ({ setNextRefetch }: { setNextRefetch: (milliseconds: number) => void }) => {
    const [failedTokenRequests, setFailedTokenRequests] = useState(0)
    const bungieClient = useBungieClient()
    const session = useSession<false>()
    const lastRefetch = useRef(0)

    if (failedTokenRequests >= 4) {
        setFailedTokenRequests(0)
        void signOut()
        bungieClient.clearToken()
    }

    const isAttemptingToRefetchToken = failedTokenRequests < 4

    // every time the session is updated, we should set the refresh interval to the remaining time on the token
    useEffect(() => {
        switch (session.status) {
            case "loading":
                break
            case "unauthenticated":
                bungieClient.clearToken()
                setNextRefetch(0)
                break
            case "authenticated":
                if (session.data.errors.includes("ExpiredBungieRefreshToken")) {
                    bungieClient.clearToken()
                    setNextRefetch(0)
                    void signOut()
                } else if (session.data.errors.includes("BungieAPIOffline")) {
                    setNextRefetch(120_000)
                } else if (
                    session.data.errors.includes("BungieAccessTokenError") &&
                    isAttemptingToRefetchToken
                ) {
                    setFailedTokenRequests(prev => prev + 1)
                    setNextRefetch(10_000)
                } else if (session.data.bungieAccessToken) {
                    setFailedTokenRequests(0)
                    const expires = new Date(session.data.bungieAccessToken.expires)
                    bungieClient.setToken({
                        value: session.data.bungieAccessToken.value,
                        expires: expires
                    })

                    const timeRemainingOnBungie = expires.getTime() - Date.now()
                    if (session.data.raidHubAccessToken?.expires) {
                        const timeRemainingOnRaidHubToken =
                            new Date(session.data.raidHubAccessToken.expires).getTime() - Date.now()
                        setNextRefetch(
                            Math.max(
                                Math.min(timeRemainingOnBungie, timeRemainingOnRaidHubToken) -
                                    30_000,
                                1000
                            )
                        )
                    } else {
                        setNextRefetch(Math.max(timeRemainingOnBungie - 30_000, 1000))
                    }

                    return bungieClient.onUnauthorized(() => {
                        lastRefetch.current = Date.now()
                        void session.update()
                    })
                } else if (session.data.raidHubAccessToken) {
                    setFailedTokenRequests(0)
                    const remaining =
                        new Date(session.data.raidHubAccessToken.expires).getTime() - Date.now()
                    setNextRefetch(Math.max(remaining - 30_000, 1000))
                } else if (session.data.errors.includes("RaidHubAuthorizationError")) {
                    setNextRefetch(10_000)
                }
        }
    }, [bungieClient, session, setNextRefetch, isAttemptingToRefetchToken, lastRefetch])

    return null
}
