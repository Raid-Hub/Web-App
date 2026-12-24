"use client"

import type { GlobalAlert } from "bungie-net-core/models"
import { useMemo } from "react"
import Link from "~/components/Link"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { formattedTimeSince } from "~/lib/presentation/dates"
import banners from "~/messages/en/banners.json"
import { useCommonSettings, useGlobalAlerts } from "~/services/bungie/hooks"
import { Alert } from "~/shad/alert"

const commonQueryOptions = {
    staleTime: 1000 * 60 * 15,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true
}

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

const Destiny2OfflineBanner = () => {
    const { t } = useTranslations("banners", banners)
    return (
        <Alert variant="info" className="w-full max-w-full overflow-auto">
            {t("destinyStatus.offline")}
        </Alert>
    )
}

const Destiny2AlertBanner = (props: { alert: GlobalAlert }) => {
    const { locale } = useLocale()
    const { t } = useTranslations("banners", banners)
    const timestamp = new Date(props.alert.AlertTimestamp)
    return (
        <Alert
            variant={
                props.alert.AlertLevel === 2 || props.alert.AlertLevel === 3 ? "warning" : "info"
            }
            className="w-full max-w-full overflow-auto">
            <Link target="_blank" href={props.alert.AlertLink} className="[color:unset]">
                <div dangerouslySetInnerHTML={{ __html: props.alert.AlertHtml }} />
                <div className="mt-1 text-sm">
                    {t("destinyStatus.posted", { time: formattedTimeSince(timestamp, locale) })}
                </div>
            </Link>
        </Alert>
    )
}
