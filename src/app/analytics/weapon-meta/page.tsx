"use client"

import { useRef } from "react"
import { z } from "zod"
import Link from "~/components/Link"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useLocalStorage } from "~/hooks/util/useLocalStorage"
import { useQueryParams } from "~/hooks/util/useQueryParams"
import { useSmoothAnchorScroll } from "~/hooks/util/useSmoothAnchorScroll"
import weaponMeta from "~/messages/en/analytics-weapon-meta.json"
import analytics from "~/messages/en/analytics.json"
import { PageHeader } from "~/shad/page-header"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shad/select"
import { RollingDateRange } from "../RollingDateRange"
import { WeaponTables } from "./WeaponTables"

type SortKey = "kills" | "usage"

export default function Page() {
    const { device, isDeviceResolved } = useLocale()
    const { t: tAnalytics } = useTranslations("analytics", analytics)
    const { t } = useTranslations("analytics-weapon-meta", weaponMeta)
    const count = device.isMobile ? 10 : 25

    const { set: setParam, get: getParam } = useQueryParams(
        z.object({
            sort: z.enum(["kills", "usage"])
        })
    )

    const defaultSort = getParam("sort", "kills")
    const [sort, setSort, isSortResolved] = useLocalStorage("weapon-meta-sort", defaultSort)

    const ref = useRef<HTMLDivElement>(null)
    useSmoothAnchorScroll(ref)

    return (
        <div ref={ref}>
            <PageHeader
                label={tAnalytics("label")}
                title={t("title")}
                description={<RollingDateRange days={7} />}
                actions={
                    <div className="flex items-center gap-3">
                        <label
                            htmlFor="sort-selector"
                            className="text-subtle text-xs font-semibold tracking-wider uppercase">
                            {t("sortBy")}
                        </label>
                        <Select
                            value={sort}
                            onValueChange={value => {
                                const next = value as SortKey
                                setSort(next)
                                setParam("sort", next)
                            }}>
                            <SelectTrigger id="sort-selector" size="sm" className="w-32">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="kills">{t("sortKills")}</SelectItem>
                                <SelectItem value="usage">{t("sortUsage")}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                }
            />
            <nav
                className="mb-4 flex items-center gap-4 md:hidden"
                id="slot-nav"
                aria-label={t("jumpToSlot")}>
                <Link
                    href="#kinetic"
                    className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors">
                    {t("slotKinetic")}
                </Link>
                <Link
                    href="#energy"
                    className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors">
                    {t("slotEnergy")}
                </Link>
                <Link
                    href="#power"
                    className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors">
                    {t("slotPower")}
                </Link>
            </nav>
            {isDeviceResolved && isSortResolved ? (
                <WeaponTables sort={sort} count={count} />
            ) : (
                <div>{t("loading")}</div>
            )}
        </div>
    )
}
