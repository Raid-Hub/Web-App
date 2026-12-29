"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { cn } from "~/lib/tw"
import profileRaids from "~/messages/en/profile-raids.json"
import { useFilterContext } from "./FilterContext"

const fieldClass = cn(
    "border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50",
    "h-8 border px-2 text-sm outline-none focus-visible:ring-1"
)

const labelClass = "text-muted-foreground flex h-8 items-center gap-1.5 text-xs"

export const DotActivityFilterControls = () => {
    const { dotFilters, setDotFilters } = useFilterContext()
    const { t } = useTranslations("profile-raids", profileRaids)
    const update = <K extends keyof typeof dotFilters>(key: K, value: (typeof dotFilters)[K]) =>
        setDotFilters(current => ({ ...current, [key]: value }))

    return (
        <>
            <label className={labelClass}>
                {t("filter.from")}
                <input
                    type="date"
                    className={cn(fieldClass, "w-36")}
                    value={dotFilters.from}
                    onChange={event => update("from", event.target.value)}
                />
            </label>
            <label className={labelClass}>
                {t("filter.to")}
                <input
                    type="date"
                    className={cn(fieldClass, "w-36")}
                    value={dotFilters.to}
                    onChange={event => update("to", event.target.value)}
                />
            </label>
            <select
                aria-label={t("filter.activityType")}
                className={cn(fieldClass, "w-36")}
                value={dotFilters.activityType}
                onChange={event =>
                    update("activityType", event.target.value as typeof dotFilters.activityType)
                }>
                <option value="all">{t("filter.anyActivity")}</option>
                <option value="checkpoint">{t("filter.checkpoints")}</option>
                <option value="full">{t("filter.fullClears")}</option>
            </select>
            <label className={labelClass}>
                <input
                    type="checkbox"
                    checked={dotFilters.hideViewed}
                    onChange={event => update("hideViewed", event.target.checked)}
                />
                {t("filter.hideViewed")}
            </label>
        </>
    )
}
