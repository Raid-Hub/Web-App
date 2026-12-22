"use client"

import Link from "next/link"
import { ForceClientSideBungieSignIn } from "~/components/ForceClientSideBungieSignIn"
import Account from "~/components/account/Account"

export const Client = () => (
    <ForceClientSideBungieSignIn
        whenSignedIn={session => (
            <>
                <h1>Welcome, {session.user.name}</h1>
                <Link href="/account/api-keys" className="underline">
                    Manage API keys
                </Link>
                <Account session={session} />
            </>
        )}
    />
)
