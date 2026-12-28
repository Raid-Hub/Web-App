import { ChevronDown } from "lucide-react"
import { useId, useState, type KeyboardEvent } from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { FilterPresets } from "~/lib/profile/filters/activityFilters"
import { cn } from "~/lib/tw"
import profileRaids from "~/messages/en/profile-raids.json"
import { useFilterContext } from "./FilterContext"

type PresetId = keyof typeof FilterPresets

const PRESET_LABEL_KEYS = {
    Default: "filter.default",
    All: "filter.all",
    Success: "filter.success",
    Lowman: "filter.lowman",
    Flawless: "filter.flawless"
} as const satisfies Record<PresetId, keyof typeof profileRaids>

const PRESET_IDS = Object.keys(FilterPresets) as PresetId[]

export const FilterSelect = () => {
    const { setFilter, filter } = useFilterContext()
    const { t } = useTranslations("profile-raids", profileRaids)
    const listId = useId()
    const [isOpen, setIsOpen] = useState(false)
    const [activeIndex, setActiveIndex] = useState(0)

    const selectedIndex = Math.max(
        0,
        PRESET_IDS.findIndex(id => id === filter?.id)
    )

    const open = () => {
        setActiveIndex(selectedIndex)
        setIsOpen(true)
    }

    const choose = (presetIndex: number) => {
        const id = PRESET_IDS[presetIndex]
        const preset = FilterPresets[id]

        setFilter({ id, filter: preset.getFilter(), displayName: preset.displayName })
        setIsOpen(false)
    }

    const handleClosedKey = (event: KeyboardEvent) => {
        if (!["Enter", " ", "ArrowDown", "ArrowUp"].includes(event.key)) return

        event.preventDefault()
        open()
    }

    const handleOpenKey = (event: KeyboardEvent) => {
        const actions: Record<string, () => void> = {
            Escape: () => setIsOpen(false),
            Enter: () => choose(activeIndex),
            " ": () => choose(activeIndex),
            ArrowDown: () => setActiveIndex(Math.min(activeIndex + 1, PRESET_IDS.length - 1)),
            ArrowUp: () => setActiveIndex(Math.max(activeIndex - 1, 0)),
            Home: () => setActiveIndex(0),
            End: () => setActiveIndex(PRESET_IDS.length - 1)
        }
        const action = actions[event.key]
        if (!action) return

        event.preventDefault()
        action()
    }

    return (
        <div className="relative">
            <button
                type="button"
                role="combobox"
                aria-label={t("filter.label")}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-controls={listId}
                aria-activedescendant={isOpen ? `${listId}-${activeIndex}` : undefined}
                className="select-frame border-line-strong bg-raise flex h-9 w-44 cursor-pointer items-center justify-between rounded-md border px-3 text-sm font-semibold"
                onClick={() => (isOpen ? setIsOpen(false) : open())}
                onKeyDown={isOpen ? handleOpenKey : handleClosedKey}
                onBlur={() => setIsOpen(false)}>
                {t(PRESET_LABEL_KEYS[PRESET_IDS[selectedIndex]])}
                <ChevronDown
                    aria-hidden
                    className={cn("text-muted-foreground size-4", isOpen && "rotate-180")}
                />
            </button>
            <ul
                id={listId}
                role="listbox"
                aria-label={t("filter.label")}
                hidden={!isOpen}
                className="border-line-strong border-t-foreground bg-popover absolute top-full right-0 z-40 mt-2 w-full overflow-hidden rounded-md border border-t-[3px] shadow-md">
                {PRESET_IDS.map((id, presetIndex) => (
                    <li
                        key={id}
                        id={`${listId}-${presetIndex}`}
                        role="option"
                        aria-selected={presetIndex === selectedIndex}
                        className={cn(
                            "text-muted-foreground flex cursor-pointer items-center gap-3 border border-transparent px-3 py-2 text-sm select-none",
                            presetIndex === selectedIndex &&
                                "bg-accent text-foreground font-semibold",
                            presetIndex === activeIndex && "border-foreground text-foreground"
                        )}
                        onMouseEnter={() => setActiveIndex(presetIndex)}
                        // Keeps focus on the button, whose blur closes the list.
                        onMouseDown={event => event.preventDefault()}
                        onClick={() => choose(presetIndex)}>
                        <span
                            aria-hidden
                            className={cn(
                                "size-2 rotate-45 border border-current",
                                presetIndex === selectedIndex && "bg-current"
                            )}
                        />
                        {t(PRESET_LABEL_KEYS[id])}
                    </li>
                ))}
            </ul>
        </div>
    )
}
