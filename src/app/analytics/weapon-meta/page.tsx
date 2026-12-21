"use client"

import Link from "next/link"
import { useRef } from "react"
import { z } from "zod"
import { useLocale } from "~/components/providers/LocaleManager"
import { useLocalStorage } from "~/hooks/util/useLocalStorage"
import { useQueryParams } from "~/hooks/util/useQueryParams"
import { useSmoothAnchorScroll } from "~/hooks/util/useSmoothAnchorScroll"
import { PageHeader } from "~/shad/page-header"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shad/select"
import { WeaponTables } from "./WeaponTables"

type SortKey = "kills" | "usage"

export default function Page() {
    const { locale, userAgent } = useLocale()
    const count = userAgent.device.type === "mobile" ? 10 : 25

    const { set: setParam, get: getParam } = useQueryParams(
        z.object({
            sort: z.enum(["kills", "usage"])
        })
    )

    const [sort, setSort] = useLocalStorage("weapon-meta-sort", () => getParam("sort", "kills"))

    const now = new Date()
    const lastWeek = new Date(now)
    lastWeek.setDate(now.getDate() - 7)

    const ref = useRef<HTMLDivElement>(null)
    useSmoothAnchorScroll(ref)

    return (
        <div ref={ref}>
            <PageHeader
                label="Analytics"
                title="Weekly Weapon Meta"
                description={`${lastWeek.toLocaleDateString(locale, {
                    dateStyle: "medium"
                })} - ${now.toLocaleDateString(locale, { dateStyle: "medium" })}`}
                actions={
                    <div className="flex items-center gap-3">
                        <label
                            htmlFor="sort-selector"
                            className="text-subtle text-xs font-semibold tracking-wider uppercase">
                            Sort by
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
                                <SelectItem value="kills">Kills</SelectItem>
                                <SelectItem value="usage">Usage</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                }
            />
            <nav
                className="mb-4 flex items-center gap-4 md:hidden"
                id="slot-nav"
                aria-label="Jump to slot">
                <Link
                    href="#kinetic"
                    className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors">
                    Kinetic
                </Link>
                <Link
                    href="#energy"
                    className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors">
                    Energy
                </Link>
                <Link
                    href="#power"
                    className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors">
                    Power
                </Link>
            </nav>
            <WeaponTables sort={sort} count={count} />
        </div>
    )
}
