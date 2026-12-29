"use client"

import { type Collection } from "@discordjs/collection"
import { useMemo, useState } from "react"
import { matchesDotActivity } from "~/lib/profile/DotActivityFilter"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { useFilterContext } from "./FilterContext"
import { ActivityHistoryView } from "./history/ActivityHistoryView"

const INITIAL_SESSION_COUNT = 20
const SESSION_PAGE_SIZE = 20

export const ActivityHistoryLayout = ({
    activities,
    isLoading,
    profileMembershipIds
}: {
    activities: Collection<string, RaidHubInstanceForPlayer>
    isLoading: boolean
    profileMembershipIds: readonly string[]
}) => {
    const [visibleSessions, setVisibleSessions] = useState(INITIAL_SESSION_COUNT)

    const { dotFilters } = useFilterContext()
    const matches = useMemo(
        () => activities.filter(activity => matchesDotActivity(activity, dotFilters)),
        [activities, dotFilters]
    )

    return (
        <ActivityHistoryView
            activities={matches}
            isFilteredOut={matches.size === 0 && activities.size > 0}
            visibleSessionCount={visibleSessions}
            isLoading={isLoading}
            profileMembershipIds={profileMembershipIds}
            onLoadMore={() => setVisibleSessions(count => count + SESSION_PAGE_SIZE)}
        />
    )
}
