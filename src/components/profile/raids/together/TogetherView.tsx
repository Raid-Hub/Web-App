"use client"

import { useMemo } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import { AuthClient } from "~/lib/auth/AuthClient"
import { SharedHistory } from "~/lib/profile/SharedHistory"
import profileTogether from "~/messages/en/profile-together.json"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import { useSharedInstances } from "~/services/raidhub/useSharedInstances"
import { Button } from "~/shad/button"
import { Skeleton } from "~/shad/skeleton"
import { RaidCardContext } from "../RaidCardContext"
import { TogetherRaidCard } from "./TogetherRaidCard"
import { TogetherRaidList } from "./TogetherRaidList"
import { TogetherSummary } from "./TogetherSummary"

export const TogetherView = ({
    membershipIds,
    areMembershipsFetched,
    raidOrder
}: {
    /** Every account whose history belongs on the viewed profile. */
    membershipIds: readonly string[]
    areMembershipsFetched: boolean
    raidOrder: readonly number[]
}) => {
    const session = useSession()
    const { t } = useTranslations("profile-together", profileTogether)
    const { pantheonIds, getActivityDefinition } = useRaidHubManifest()

    const viewerIds = useMemo(() => {
        const user = session.data?.user
        const primary = session.data?.primaryDestinyMembershipId
        return (
            user?.profiles
                .map(p => p.destinyMembershipId)
                .sort((a, b) => Number(b === primary) - Number(a === primary)) ?? []
        )
    }, [session.data])

    const query = useSharedInstances(viewerIds, membershipIds, { enabled: areMembershipsFetched })
    const history = useMemo(
        () => query.data && new SharedHistory(query.data.instances),
        [query.data]
    )

    if (session.status === "unauthenticated") {
        return (
            <div>
                <p>{t("loginRequired")}</p>
                <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => {
                        AuthClient.signIn()
                    }}>
                    {t("logIn")}
                </Button>
            </div>
        )
    }

    if (query.isError) {
        return (
            <p>
                {t("error", {
                    message:
                        query.error instanceof RaidHubError
                            ? query.error.errorCode
                            : (query.error as Error).message
                })}
            </p>
        )
    }

    if (!history) return <Skeleton className="h-96 w-full" />
    if (history.activities.length === 0) return <p>{t("empty")}</p>

    const groups = history.byActivity()
    const activityIds = history.orderedActivityIds(
        raidOrder,
        pantheonIds,
        id => getActivityDefinition(id)?.releaseDate ?? null
    )

    return (
        <div className="flex w-full max-w-full flex-col gap-4">
            <TogetherSummary history={history} />
            {query.data?.truncated && (
                <p className="text-muted-foreground text-sm">{t("truncated")}</p>
            )}
            <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(min(325px,100%),1fr))] items-start gap-4">
                {activityIds.map(id => (
                    <RaidCardContext
                        key={id}
                        raidId={id}
                        activities={groups.get(id)}
                        isLoadingActivities={false}>
                        <TogetherRaidCard history={history} />
                    </RaidCardContext>
                ))}
            </div>
            <TogetherRaidList history={history} activityIds={activityIds} />
        </div>
    )
}
