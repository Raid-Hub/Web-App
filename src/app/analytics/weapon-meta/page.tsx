"use client"

import Link from "next/link"
import { useRef } from "react"
import { z } from "zod"
import { useLocale } from "~/components/providers/LocaleManager"
import { useLocalStorage } from "~/hooks/util/useLocalStorage"
import { useQueryParams } from "~/hooks/util/useQueryParams"
import { useSmoothAnchorScroll } from "~/hooks/util/useSmoothAnchorScroll"
import { PageHeader } from "~/shad/page-header"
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
            />
            <div className="relative">
                <div className="mb-4 flex flex-wrap items-center justify-start gap-4">
                    <div>
                        <nav className="flex items-center justify-start gap-4" id="slot-nav">
                            <label htmlFor="slot-nav" className="text-subtle text-sm">
                                {"Jump: "}
                            </label>
                            <Link
                                href="#kinetic"
                                className="text-muted-foreground hover:text-foreground text-sm">
                                Kinetic
                            </Link>
                            <Link
                                href="#energy"
                                className="text-muted-foreground hover:text-foreground text-sm">
                                Energy
                            </Link>
                            <Link
                                href="#power"
                                className="text-muted-foreground hover:text-foreground text-sm">
                                Power
                            </Link>
                        </nav>
                    </div>
                    <div>
                        <label htmlFor="sort-selector" className="text-subtle mr-2 text-sm">
                            {"Sort by:"}
                        </label>
                        <select
                            className="bg-background border-input h-8 border px-2 text-sm"
                            id="sort-selector"
                            value={sort}
                            onChange={e => {
                                const value = e.target.value as SortKey
                                setSort(value)
                                setParam("sort", value)
                            }}>
                            <option value="kills">Kills</option>
                            <option value="usage">Usage</option>
                        </select>
                    </div>
                </div>
                <WeaponTables sort={sort} count={count} />
            </div>
        </div>
    )
}
