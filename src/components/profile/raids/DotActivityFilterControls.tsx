"use client"

import { Check, EyeOff, SlidersHorizontal, X } from "lucide-react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { DEFAULT_DOT_ACTIVITY_FILTERS } from "~/lib/profile/DotActivityFilter"
import { cn } from "~/lib/tw"
import profileRaids from "~/messages/en/profile-raids.json"
import { Button } from "~/shad/button"
import { useFilterContext } from "./FilterContext"

const PANEL_ID = "dot-activity-filters"

const ACTIVITY_TYPES = [
    ["all", "filter.anyActivity"],
    ["full", "filter.fullClears"],
    ["checkpoint", "filter.checkpoints"]
] as const

export const DotActivityFilterToggle = ({
    isOpen,
    onToggle
}: {
    isOpen: boolean
    onToggle: () => void
}) => {
    const { dotFilters } = useFilterContext()
    const { t } = useTranslations("profile-raids", profileRaids)
    const activeCount = [
        dotFilters.from || dotFilters.to,
        dotFilters.activityType !== "all",
        dotFilters.hideViewed
    ].filter(Boolean).length

    return (
        <Button
            variant={isOpen ? "secondary" : "ghost"}
            size="sm"
            aria-expanded={isOpen}
            aria-controls={PANEL_ID}
            onClick={onToggle}>
            <SlidersHorizontal />
            {t("toolbar.moreFilters")}
            {activeCount > 0 && (
                <span className="bg-foreground text-background min-w-4 px-1 text-xs tabular-nums">
                    {activeCount}
                </span>
            )}
        </Button>
    )
}

const DateField = ({
    label,
    value,
    onChange
}: {
    label: string
    value: string
    onChange: (value: string) => void
}) => (
    <input
        type="date"
        aria-label={label}
        title={label}
        className={cn(
            "h-8 min-w-0 flex-1 bg-transparent px-2 text-sm tabular-nums scheme-dark outline-none",
            "focus-visible:ring-ring focus-visible:ring-2 sm:w-36 sm:flex-none",
            !value && "text-muted-foreground"
        )}
        value={value}
        onChange={event => onChange(event.target.value)}
    />
)

export const DotActivityFilterPanel = () => {
    const { dotFilters, setDotFilters } = useFilterContext()
    const { t } = useTranslations("profile-raids", profileRaids)
    const update = <K extends keyof typeof dotFilters>(key: K, value: (typeof dotFilters)[K]) =>
        setDotFilters(current => ({ ...current, [key]: value }))
    const isDefault = (
        Object.keys(DEFAULT_DOT_ACTIVITY_FILTERS) as (keyof typeof dotFilters)[]
    ).every(key => dotFilters[key] === DEFAULT_DOT_ACTIVITY_FILTERS[key])

    return (
        <div
            id={PANEL_ID}
            className="border-line flex flex-wrap items-center gap-x-4 gap-y-2 border-b py-2 sm:justify-end">
            <div
                role="group"
                aria-label={t("filter.activityType")}
                className="border-line flex w-full border p-0.5 sm:w-auto">
                {ACTIVITY_TYPES.map(([type, labelKey]) => (
                    <Button
                        key={type}
                        variant={dotFilters.activityType === type ? "secondary" : "ghost"}
                        size="sm"
                        className="h-7 flex-1"
                        aria-pressed={dotFilters.activityType === type}
                        onClick={() => update("activityType", type)}>
                        {t(labelKey)}
                    </Button>
                ))}
            </div>
            <div className="border-line flex w-full items-center border sm:w-auto">
                <DateField
                    label={t("filter.from")}
                    value={dotFilters.from}
                    onChange={value => update("from", value)}
                />
                <span aria-hidden className="text-muted-foreground px-1">
                    –
                </span>
                <DateField
                    label={t("filter.to")}
                    value={dotFilters.to}
                    onChange={value => update("to", value)}
                />
            </div>
            <Button
                variant={dotFilters.hideViewed ? "secondary" : "outline"}
                size="sm"
                aria-pressed={dotFilters.hideViewed}
                onClick={() => update("hideViewed", !dotFilters.hideViewed)}>
                {dotFilters.hideViewed ? <Check /> : <EyeOff />}
                {t("filter.hideViewed")}
            </Button>
            <Button
                variant="ghost"
                size="sm"
                disabled={isDefault}
                onClick={() => setDotFilters(DEFAULT_DOT_ACTIVITY_FILTERS)}>
                <X />
                {t("filter.clear")}
            </Button>
        </div>
    )
}
