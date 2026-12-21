"use client"

import { Collection } from "@discordjs/collection"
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
                <Account
                    session={session}
                    providers={new Collection(providers.map(p => [p.id, p]))}
                />
            </>
        )}
    />
)
