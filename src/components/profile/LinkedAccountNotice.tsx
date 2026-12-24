"use client"

import Link from "~/components/Link"
import { usePageProps } from "~/components/PageWrapper"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { PLATFORM_NAMES } from "~/lib/destiny/platformNames"
import { LinkedAccounts } from "~/lib/profile/LinkedAccounts"
import { type ProfileProps } from "~/lib/profile/types"
import profileMessages from "~/messages/en/profile.json"
import { useLinkedProfiles } from "~/services/bungie/hooks"
import { Alert } from "~/shad/alert"

export const LinkedAccountNotice = () => {
    const { destinyMembershipId } = usePageProps<ProfileProps>()
    const { locale } = useLocale()
    const { t } = useTranslations("profile", profileMessages)
    const { data } = useLinkedProfiles({ membershipId: destinyMembershipId })

    const newer = LinkedAccounts.newerThan(data?.profiles, destinyMembershipId)
    if (!newer) return null

    const viewed = data?.profiles.find(p => p.membershipId === destinyMembershipId)
    const lastPlayed = new Date(viewed?.dateLastPlayed ?? 0)

    return (
        <Alert variant="warning" className="flex w-full flex-wrap items-center gap-x-2 gap-y-1">
            <span>
                {lastPlayed.getTime() > 0 &&
                    `${t("linkedAccount.lastPlayed", {
                        date: lastPlayed.toLocaleDateString(locale, {
                            month: "short",
                            year: "numeric"
                        })
                    })} `}
                {t("linkedAccount.newer", {
                    platform: PLATFORM_NAMES[newer.membershipType]
                })}
            </span>
            <Link
                href={`/profile/${newer.membershipId}`}
                className="font-semibold underline underline-offset-4">
                {t("linkedAccount.view")}
            </Link>
        </Alert>
    )
}
