"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { cn } from "~/lib/tw"
import profileRaids from "~/messages/en/profile-raids.json"
import { useFilterContext } from "./FilterContext"

const fieldClass = cn(
    "border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50",
    "h-8 border px-2 text-sm outline-none focus-visible:ring-1"
)

export const DotActivityFilterControls = () => {
    const { dotFilters, setDotFilters } = useFilterContext()
    const { t } = useTranslations("profile-raids", profileRaids)
    const update = <K extends keyof typeof dotFilters>(key: K, value: (typeof dotFilters)[K]) =>
        setDotFilters(current => ({ ...current, [key]: value }))

    return (
        <>
            <input
                type="search"
                aria-label={t("filter.player")}
                placeholder={t("filter.player")}
                className={cn(fieldClass, "w-36")}
                value={dotFilters.player}
                onChange={event => update("player", event.target.value)}
            />
            <select
                aria-label={t("filter.character")}
                className={cn(fieldClass, "w-32")}
                value={dotFilters.characterClass}
                onChange={event =>
                    update("characterClass", event.target.value as typeof dotFilters.characterClass)
                }>
                <option value="all">{t("filter.anyCharacter")}</option>
                <option value="titan">{t("filter.titan")}</option>
                <option value="hunter">{t("filter.hunter")}</option>
                <option value="warlock">{t("filter.warlock")}</option>
            </select>
            <input
                type="date"
                aria-label={t("filter.from")}
                title={t("filter.from")}
                className={cn(fieldClass, "w-36")}
                value={dotFilters.from}
                onChange={event => update("from", event.target.value)}
            />
            <input
                type="date"
                aria-label={t("filter.to")}
                title={t("filter.to")}
                className={cn(fieldClass, "w-36")}
                value={dotFilters.to}
                onChange={event => update("to", event.target.value)}
            />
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
            <label className="text-muted-foreground flex h-8 items-center gap-1.5 text-xs">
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
