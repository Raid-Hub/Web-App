"use client"

import { Diamond } from "lucide-react"
import Link from "next/link"
import { useMemo } from "react"
import { useRaidCardContext } from "~/components/profile/raids/RaidCardContext"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useFlawlessTriumphs } from "~/hooks/profile/useFlawlessTriumphs"
import { FlawlessTriumphs } from "~/lib/profile/FlawlessTriumphs"
import profileRaids from "~/messages/en/profile-raids.json"

/** Marks a raid whose flawless triumph the player holds, linking the clear that best matches it. */
export const FlawlessTriumphMark = () => {
    const { activities, raidId } = useRaidCardContext()
    const { t } = useTranslations("profile-raids", profileRaids)

    const earned = useFlawlessTriumphs()

    const clear = useMemo(
        () => (activities ? FlawlessTriumphs.clear(Array.from(activities.values())) : null),
        [activities]
    )

    if (!earned?.has(raidId)) return null

    const label = t("card.flawless")
    const icon = <Diamond aria-hidden className="size-4 fill-current drop-shadow" />

    return clear ? (
        <Link
            href={`/pgcr/${clear.instanceId}`}
            title={label}
            aria-label={label}
            className="shrink-0 text-white transition-transform hover:scale-125">
            {icon}
        </Link>
    ) : (
        <span role="img" title={label} aria-label={label} className="shrink-0 text-white">
            {icon}
        </span>
    )
}
