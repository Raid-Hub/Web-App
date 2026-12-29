"use client"

import dynamic from "next/dynamic"
import { useState } from "react"
import DestinyManifestManager from "~/components/providers/DestinyManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import accountTags from "~/messages/en/account-tags.json"
import { Button } from "~/shad/button"

const LoadingClears = () => {
    const { t } = useTranslations("account-tags", accountTags)
    return <p className="text-muted-foreground text-sm">{t("loading")}</p>
}

const TagChoices = dynamic(() => import("./TagChoices").then(m => m.TagChoices), {
    ssr: false,
    loading: () => <LoadingClears />
})

/** Loads a player's clear history only after the owner asks for it. */
export function TagSelector({ destinyMembershipId }: { destinyMembershipId: string }) {
    const { t } = useTranslations("account-tags", accountTags)
    const [open, setOpen] = useState(false)

    return open ? (
        <DestinyManifestManager>
            <TagChoices destinyMembershipId={destinyMembershipId} />
        </DestinyManifestManager>
    ) : (
        <div className="flex flex-col items-start gap-2">
            <p className="text-muted-foreground text-sm">{t("description")}</p>
            <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
                {t("choose")}
            </Button>
        </div>
    )
}
