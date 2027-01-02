"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useRaidSeals } from "~/hooks/profile/useRaidSeals"
import { RaidSeals, type RaidSeal } from "~/lib/profile/RaidSeals"
import profileSeals from "~/messages/en/profile-seals.json"
import { useRaidHubSeals } from "~/services/raidhub/useRaidHubSeals"
import { Skeleton } from "~/shad/skeleton"
import { SealButton } from "./SealButton"

const PANTHEON_ACTIVITY_MIN_ID = 100

export const SealRow = () => {
    const { t } = useTranslations("profile-seals", profileSeals)
    const catalog = useRaidHubSeals()
    const seals = useRaidSeals()
    const count = seals && RaidSeals.count(seals)

    const group = (list: readonly RaidSeal[]) =>
        list.map(seal => <SealButton key={seal.key} seal={seal} size={32} showActivity />)

    // Nothing to show until RaidHub has described the seals
    if (catalog.isError || catalog.data?.length === 0) return null

    return (
        <div className="border-line border-t pt-3">
            <div className="text-subtle mb-2 text-xs font-semibold tracking-wider uppercase">
                {t("heading")}
                {count && (
                    <span className="text-foreground ml-2">
                        {count.earned} / {count.total}
                    </span>
                )}
            </div>
            {seals === undefined ? (
                <Skeleton className="h-8 w-full max-w-md" />
            ) : seals === null ? (
                <p className="text-subtle flex h-8 items-center text-sm">{t("private")}</p>
            ) : (
                <div className="flex flex-wrap items-center gap-2.5">
                    {group(seals.filter(s => s.activityIds[0] < PANTHEON_ACTIVITY_MIN_ID))}
                    <span className="bg-line-strong h-6 w-px" aria-hidden />
                    {group(seals.filter(s => s.activityIds[0] >= PANTHEON_ACTIVITY_MIN_ID))}
                </div>
            )}
        </div>
    )
}
