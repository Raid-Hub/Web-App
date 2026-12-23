import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { cn } from "~/lib/tw"
import adminReporting from "~/messages/en/admin-reporting.json"
import { type InstanceFlag } from "~/services/raidhub/types"
import { getCheatCheckReasonsFromBitmask } from "./cheat-flags"

export function InstanceFlagArea(flag: InstanceFlag) {
    const { t } = useTranslations("admin-reporting", adminReporting)
    return (
        <div className="space-y-1 rounded-sm border border-white/10 bg-black/30 p-2 text-sm">
            <div className="flex justify-start gap-2">
                <span className="text-white/60">{t("flaggedAt")}</span>
                <span>{new Date(flag.flaggedAt).toLocaleString()}</span>
            </div>
            <div className="flex justify-start gap-2">
                <span className="text-white/60">{t("cheatProbability")}</span>
                <span
                    className={cn(
                        flag.cheatProbability > 0.4
                            ? "text-red-400"
                            : flag.cheatProbability > 0.15
                              ? "text-yellow-400"
                              : "text-green-400"
                    )}>
                    {(flag.cheatProbability * 100).toFixed(2)}%
                </span>
            </div>
            <div className="flex justify-start gap-2">
                <span className="text-white/60">{t("detection")}</span>
                <span>{getCheatCheckReasonsFromBitmask(flag.cheatCheckBitmask).join(", ")}</span>
            </div>
            <div className="flex justify-start gap-2">
                <span className="text-white/60">{t("checkCheatVersion")}</span>
                <span>{flag.cheatCheckVersion}</span>
            </div>
        </div>
    )
}
