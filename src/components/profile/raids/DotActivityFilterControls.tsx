"use client"

import { Check, EyeOff, SlidersHorizontal, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { DEFAULT_DOT_ACTIVITY_FILTERS } from "~/lib/profile/DotActivityFilter"
import { FilterPresets } from "~/lib/profile/filters/activityFilters"
import { cn } from "~/lib/tw"
import profileRaids from "~/messages/en/profile-raids.json"
import { Button } from "~/shad/button"
import { useFilterContext } from "./FilterContext"
import { FilterSelect } from "./FilterSelect"

const PANEL_ID = "dot-activity-filters"

const ACTIVITY_TYPES = [
    ["all", "filter.anyActivity"],
    ["full", "filter.fullClears"],
    ["checkpoint", "filter.checkpoints"]
] as const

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
            "h-8 w-full min-w-0 flex-1 bg-transparent px-2 text-sm tabular-nums scheme-dark outline-none",
            "focus-visible:ring-ring focus-visible:ring-2",
            !value && "text-muted-foreground"
        )}
        value={value}
        onChange={event => onChange(event.target.value)}
    />
)

const DotActivityFilterPanel = () => {
    const { filter, setFilter, dotFilters, setDotFilters } = useFilterContext()
    const { t } = useTranslations("profile-raids", profileRaids)
    const update = <K extends keyof typeof dotFilters>(key: K, value: (typeof dotFilters)[K]) =>
        setDotFilters(current => ({ ...current, [key]: value }))
    const isPresetDefault = !filter || filter.id === "Default"
    const areDotFiltersDefault = (
        Object.keys(DEFAULT_DOT_ACTIVITY_FILTERS) as (keyof typeof dotFilters)[]
    ).every(key => dotFilters[key] === DEFAULT_DOT_ACTIVITY_FILTERS[key])
    const clear = () => {
        setFilter({
            id: "Default",
            displayName: FilterPresets.Default.displayName,
            filter: FilterPresets.Default.getFilter()
        })
        setDotFilters(DEFAULT_DOT_ACTIVITY_FILTERS)
    }

    return (
        <div
            id={PANEL_ID}
            className="border-line-strong bg-popover absolute top-full right-0 z-30 mt-1 flex w-80 max-w-full flex-col gap-2 border p-2 shadow-lg">
            <FilterSelect />
            <div
                role="group"
                aria-label={t("filter.activityType")}
                className="border-line flex border p-0.5">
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
            <div className="border-line flex items-center border">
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
            <div className="flex items-center justify-between">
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
                    disabled={isPresetDefault && areDotFiltersDefault}
                    onClick={clear}>
                    <X />
                    {t("filter.clear")}
                </Button>
            </div>
        </div>
    )
}

export const DotActivityFilterMenu = () => {
    const { filter, dotFilters } = useFilterContext()
    const { t } = useTranslations("profile-raids", profileRaids)
    const [isOpen, setIsOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)
    const activeCount = [
        filter && filter.id !== "Default",
        dotFilters.from || dotFilters.to,
        dotFilters.activityType !== "all",
        dotFilters.hideViewed
    ].filter(Boolean).length

    useEffect(() => {
        if (!isOpen) return
        const closeOnOutside = (event: PointerEvent) => {
            if (!ref.current?.contains(event.target as Node)) setIsOpen(false)
        }
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") setIsOpen(false)
        }
        document.addEventListener("pointerdown", closeOnOutside)
        document.addEventListener("keydown", closeOnEscape)
        return () => {
            document.removeEventListener("pointerdown", closeOnOutside)
            document.removeEventListener("keydown", closeOnEscape)
        }
    }, [isOpen])

    return (
        <div ref={ref}>
            <Button
                variant={isOpen ? "secondary" : "ghost"}
                size="sm"
                aria-expanded={isOpen}
                aria-controls={PANEL_ID}
                onClick={() => setIsOpen(value => !value)}>
                <SlidersHorizontal />
                {t("toolbar.moreFilters")}
                {activeCount > 0 && (
                    <span className="bg-foreground text-background min-w-4 px-1 text-xs tabular-nums">
                        {activeCount}
                    </span>
                )}
            </Button>
            {isOpen && <DotActivityFilterPanel />}
        </div>
    )
}
