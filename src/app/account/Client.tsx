"use client"

import { Collection } from "@discordjs/collection"
import Link from "next/link"
import { ForceClientSideBungieSignIn } from "~/components/ForceClientSideBungieSignIn"
import Account from "~/components/account/Account"
import { PageHeader } from "~/shad/page-header"

export const Client = ({
    providers
}: {
    providers: {
        id: string
        name: string
        type: string
    }[]
}) => (
    <ForceClientSideBungieSignIn
        whenSignedIn={session => (
            <>
                <PageHeader label="Account" title={`Welcome, ${session.user.name}`} />
                <Link href="/account/api-keys" className="text-hyperlink underline">
                    Manage API keys
                </Link>
                <Account
                    session={session}
                    providers={new Collection(providers.map(p => [p.id, p]))}
                />
            </>
        )}
    />
)
