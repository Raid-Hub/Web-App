"use client"

import dynamic from "next/dynamic"
import { useState } from "react"
import { HoverNote } from "~/components/pgcr/hover-note"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { type RaidSeal } from "~/lib/profile/RaidSeals"
import { cn } from "~/lib/tw"
import profileSeals from "~/messages/en/profile-seals.json"
import { SealIcon } from "./SealIcon"

const SealDialog = dynamic(() => import("./SealDialog").then(mod => mod.SealDialog), {
    ssr: false
})

export const SealButton = ({
    seal,
    size,
    showActivity = false,
    className
}: {
    seal: RaidSeal
    size: number
    /** Names the raid in the hover, for places that do not already show it. */
    showActivity?: boolean
    className?: string
}) => {
    const { t } = useTranslations("profile-seals", profileSeals)
    const { getActivityString } = useRaidHubManifest()
    const [open, setOpen] = useState(false)
    const activity = getActivityString(seal.activityIds[0])

    return (
        <>
            <HoverNote
                className={cn("inline-block", className)}
                note={
                    <span className="block text-left normal-case">
                        <span className="block text-sm font-bold">{seal.title}</span>
                        {showActivity && (
                            <span className="text-muted-foreground block">{activity}</span>
                        )}
                        {seal.status === "unavailable" ? (
                            <>
                                <span className="text-subtle block">{t("unavailable")}</span>
                                <span className="text-muted-foreground block">
                                    {t("howEarned", { total: seal.total, activity })}
                                </span>
                            </>
                        ) : (
                            <span
                                className={cn(
                                    "block",
                                    seal.status === "earned" ? "text-status-success" : "text-subtle"
                                )}>
                                {seal.status === "earned"
                                    ? t("earned")
                                    : t("progress", { done: seal.done, total: seal.total })}
                            </span>
                        )}
                    </span>
                }>
                <button
                    type="button"
                    aria-label={t("open", { title: seal.title })}
                    onClick={() => setOpen(true)}
                    className="focus-visible:ring-ring block cursor-pointer focus-visible:ring-2 focus-visible:outline-hidden">
                    <SealIcon icon={seal.icon} status={seal.status} size={size} />
                </button>
            </HoverNote>
            {open && <SealDialog seal={seal} onClose={() => setOpen(false)} />}
        </>
    )
}
