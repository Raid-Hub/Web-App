"use client"

import { Collection } from "@discordjs/collection"
import { ForceClientSideBungieSignIn } from "~/components/ForceClientSideBungieSignIn"
import Link from "~/components/Link"
import Account from "~/components/account/Account"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import account from "~/messages/en/account.json"
import { PageHeader } from "~/shad/page-header"

export const Client = ({
    providers
}: {
    providers: {
        id: string
        name: string
        type: string
    }[]
}) => {
    const { t } = useTranslations("account", account)

    return (
        <ForceClientSideBungieSignIn
            whenSignedIn={session => (
                <>
                    <PageHeader
                        label={t("pageLabel")}
                        title={t("welcome", { name: session.user.name ?? "" })}
                    />
                    <Link href="/account/api-keys" className="text-hyperlink underline">
                        {t("manageApiKeys")}
                    </Link>
                    <Account
                        session={session}
                        providers={new Collection(providers.map(p => [p.id, p]))}
                    />
                </>
            )}
        />
    )
}
