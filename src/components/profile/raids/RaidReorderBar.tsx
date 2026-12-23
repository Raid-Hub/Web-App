import { ArrowDown, ArrowUp } from "lucide-react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import profileRaids from "~/messages/en/profile-raids.json"
import { Button } from "~/shad/button"

export const RaidReorderBar = ({
    name,
    isFirst,
    isLast,
    onMove
}: {
    name: string
    isFirst: boolean
    isLast: boolean
    onMove: (direction: -1 | 1) => void
}) => {
    const { t } = useTranslations("profile-raids", profileRaids)

    return (
        <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-semibold">{name}</span>
            <div className="flex shrink-0 items-center gap-1">
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={t("reorder.earlierNamed", { name })}
                    title={t("reorder.earlier")}
                    disabled={isFirst}
                    onClick={() => onMove(-1)}>
                    <ArrowUp />
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={t("reorder.laterNamed", { name })}
                    title={t("reorder.later")}
                    disabled={isLast}
                    onClick={() => onMove(1)}>
                    <ArrowDown />
                </Button>
            </div>
        </div>
    )
}
