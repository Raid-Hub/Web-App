import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { FilterPresets } from "~/lib/profile/filters/activityFilters"
import { cn } from "~/lib/tw"
import profileRaids from "~/messages/en/profile-raids.json"
import { useFilterContext } from "./FilterContext"

const PRESET_LABEL_KEYS = {
    Default: "filter.default",
    All: "filter.all",
    Success: "filter.success",
    Lowman: "filter.lowman",
    Flawless: "filter.flawless"
} as const satisfies Record<keyof typeof FilterPresets, keyof typeof profileRaids>

export const FilterSelect = () => {
    const { setFilter, filter } = useFilterContext()
    const { t } = useTranslations("profile-raids", profileRaids)

    return (
        <select
            aria-label={t("filter.label")}
            className={cn(
                "border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 border",
                "h-8 w-full px-2 text-sm outline-none focus-visible:ring-1",
                "disabled:cursor-not-allowed disabled:opacity-50"
            )}
            value={filter?.id ?? "Default"}
            onChange={event => {
                const value = event.target.value as keyof typeof FilterPresets
                const preset = FilterPresets[value]
                if (!preset) return

                setFilter({
                    id: value,
                    filter: preset.getFilter(),
                    displayName: preset.displayName
                })
            }}>
            {(Object.keys(FilterPresets) as (keyof typeof FilterPresets)[]).map(id => (
                <option key={id} value={id}>
                    {t(PRESET_LABEL_KEYS[id])}
                </option>
            ))}
        </select>
    )
}
