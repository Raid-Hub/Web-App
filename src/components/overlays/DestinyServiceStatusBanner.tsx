"use client"

import type { GlobalAlert } from "bungie-net-core/models"
import Link from "next/link"
import { useMemo } from "react"
import { cn } from "~/lib/tw"
import { useCommonSettings, useGlobalAlerts } from "~/services/bungie/hooks"
import { formattedTimeSince } from "~/util/presentation/formatting"

const commonQueryOptions = {
    staleTime: 1000 * 60 * 15,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true
}

const panelClassName =
    "relative w-full max-w-full overflow-auto border border-line-dark/60 p-2 transition-transform duration-100 ease-in-out"

const offlineSoonTodayAlertKeys = [
    "D2-OfflineSoonToday",
    "All-OfflineSoonToday",
    "D2-OfflineNowNoEndTime"
]
const offlineSoonTomorrowAlertKeys = ["D2-OfflineSoonTomorrow", "All-OfflineSoonTomorrow"]

export const DestinyServiceStatusBanner = () => {
    const { data: d2ServersOnline } = useCommonSettings<boolean | null>({
        ...commonQueryOptions,
        refetchInterval: isEnabled => {
            const utcHour = new Date().getUTCHours()
            const hoursFromReset = Math.abs(utcHour - 17)
            return 3 * (hoursFromReset + 1) * (isEnabled ? 3 : 1) * 60000
        },
        select: settings => settings.systems.Destiny2?.enabled ?? null
    })
    const { data: alerts } = useGlobalAlerts(
        { includestreaming: true },
        {
            ...commonQueryOptions,
            refetchInterval: () => {
                const utcHour = new Date().getUTCHours()
                // Refetch every 5 minutes if near reset
                return (utcHour >= 17 && d2ServersOnline === false ? 5 : 60) * 60000
            }
        }
    )

    const filteredAlerts = useMemo(() => {
        const utcHour = new Date().getUTCHours()
        const utcDayOfWeek = new Date().getUTCDay()

        // Remove D2-OfflineSoonToday if:
        // - Servers are offline
        // - Past reset today
        // - More than 12 hours until next reset

        const alertsPruned = alerts?.filter(
            alert => !offlineSoonTomorrowAlertKeys.includes(alert.AlertKey)
        )

        const canShowOfflineTodayAlerts =
            d2ServersOnline && utcDayOfWeek === 2 && (utcHour < 17 || utcHour >= 5)

        return canShowOfflineTodayAlerts
            ? alertsPruned
            : alertsPruned?.filter(alert => !offlineSoonTodayAlertKeys.includes(alert.AlertKey))
    }, [d2ServersOnline, alerts])

    return (
        <div className="relative w-full">
            {d2ServersOnline === false && <Destiny2OfflineBanner />}
            {filteredAlerts?.map(alert => (
                <Destiny2AlertBanner key={alert.AlertKey} alert={alert} />
            ))}
        </div>
    )
}

const Destiny2OfflineBanner = () => (
    <div className={cn(panelClassName, "bg-status-info")}>
        Destiny 2 game servers are currently offline.
    </div>
)

const Destiny2AlertBanner = (props: { alert: GlobalAlert }) => {
    const timestamp = new Date(props.alert.AlertTimestamp)
    return (
        <div
            className={cn(
                panelClassName,
                props.alert.AlertLevel === 1 && "bg-status-info text-fg-white",
                (props.alert.AlertLevel === 2 || props.alert.AlertLevel === 3) &&
                    "bg-status-warning text-black",
                props.alert.AlertLevel !== 1 &&
                    props.alert.AlertLevel !== 2 &&
                    props.alert.AlertLevel !== 3 &&
                    "bg-surface-medium text-fg-white"
            )}>
            <Link target="_blank" href={props.alert.AlertLink} className="[color:unset]">
                <div dangerouslySetInnerHTML={{ __html: props.alert.AlertHtml }} />
                <div className="mt-1 text-[0.875rem]">Posted {formattedTimeSince(timestamp)}</div>
            </Link>
        </div>
    )
}
