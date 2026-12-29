"use client"

import { type Collection } from "@discordjs/collection"
import { useState } from "react"
import { type HistoryStatus } from "~/services/raidhub/HistoryPages"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { ActivityHistoryView } from "./history/ActivityHistoryView"

const INITIAL_SESSION_COUNT = 20
const SESSION_PAGE_SIZE = 20

export const ActivityHistoryLayout = ({
    activities,
    isLoading,
    historyStatus,
    profileMembershipIds
}: {
    activities: Collection<string, RaidHubInstanceForPlayer>
    isLoading: boolean
    historyStatus: HistoryStatus
    profileMembershipIds: readonly string[]
}) => {
    const [visibleSessions, setVisibleSessions] = useState(INITIAL_SESSION_COUNT)

    return (
        <ActivityHistoryView
            activities={activities}
            visibleSessionCount={visibleSessions}
            isLoading={isLoading}
            historyStatus={historyStatus}
            profileMembershipIds={profileMembershipIds}
            onLoadMore={() => setVisibleSessions(count => count + SESSION_PAGE_SIZE)}
        />
    )
}
