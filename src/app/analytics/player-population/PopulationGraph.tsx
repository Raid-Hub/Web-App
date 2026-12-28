import { memo, useMemo, useState } from "react"
import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
    type TooltipProps
} from "recharts"
import { useLocale } from "~/components/providers/LocaleManager"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { formattedNumber } from "~/lib/presentation/formatting"
import population from "~/messages/en/analytics-population.json"
import { type RaidHubMetricsPopulationRollingDayResponse } from "~/services/raidhub/types"

const colors: Record<number, string> = {
    4: "#fffcd1",
    7: "#97fcbb",
    8: "#979efc",
    9: "#a7d9fc",
    10: "#fa947a",
    11: "#facb7a",
    12: "#fcbdff",
    13: "#80e083",
    14: "#ff5773"
}

export const PopulationGraph = memo(function PopulationGraph({
    data
}: {
    data: RaidHubMetricsPopulationRollingDayResponse
}) {
    const [selectedLine, setSelectedLine] = useState<number | null>(null)
    const { locale, device } = useLocale()
    const { activeRaids, getActivityDefinition } = useRaidHubManifest()
    const { t } = useTranslations("analytics-population", population)

    const isMobile = device.isMobile
    const height = isMobile ? 400 : 500

    const values = useMemo(
        () =>
            data
                .toReversed()
                .slice(isMobile ? -12 : 0)
                .map(({ population, hour }) => {
                    const ts = new Date(hour).getTime()
                    const now = Date.now()
                    return {
                        timestamp: ts,
                        population: Object.fromEntries(
                            Object.entries(population).map(([k, val]) => {
                                const hoursBehindNow = Math.min((now - ts) / 3600_000, 4)
                                const estimateRatioReported =
                                    (hoursBehindNow / 4) **
                                    (0.6 + (hoursBehindNow <= 1 ? (1 - hoursBehindNow) * 0.3 : 0))

                                return [k, Math.round(val / estimateRatioReported)]
                            })
                        )
                    }
                }),
        [isMobile, data]
    )

    return (
        <div className="flex flex-col gap-3">
            <div style={{ height }} className="w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                        data={values}
                        margin={
                            isMobile
                                ? { top: 8, right: 8, left: 0, bottom: 8 }
                                : { top: 8, right: 16, left: 8, bottom: 8 }
                        }>
                        <CartesianGrid stroke="var(--line)" strokeDasharray="2 2" />
                        <XAxis
                            allowDecimals
                            hide={false}
                            orientation="bottom"
                            height={50}
                            mirror={false}
                            xAxisId={0}
                            type="category"
                            padding={{ left: 0, right: 0 }}
                            allowDataOverflow={false}
                            scale="auto"
                            reversed={false}
                            allowDuplicatedCategory
                            dataKey="timestamp"
                            stroke="var(--line-strong)"
                            tick={{ fill: "var(--subtle)", fontSize: 12 }}
                            tickFormatter={(value: number) =>
                                new Date(value).toLocaleTimeString(locale, {
                                    hour: "2-digit",
                                    minute: "2-digit"
                                })
                            }
                            label={
                                isMobile
                                    ? undefined
                                    : {
                                          value: t("axisHour"),
                                          position: "insideBottom",
                                          fill: "var(--subtle)"
                                      }
                            }
                        />
                        <YAxis
                            allowDuplicatedCategory
                            allowDecimals
                            hide={false}
                            orientation="left"
                            width={80}
                            mirror={false}
                            yAxisId={0}
                            type="number"
                            padding={{ top: 0, bottom: 0 }}
                            allowDataOverflow={false}
                            scale="auto"
                            reversed={false}
                            stroke="var(--line-strong)"
                            tick={{ fill: "var(--subtle)", fontSize: 12 }}
                            label={
                                isMobile
                                    ? undefined
                                    : {
                                          value: t("axisPlayersPerHour"),
                                          angle: -90,
                                          position: "insideLeft",
                                          fill: "var(--subtle)"
                                      }
                            }
                        />
                        <Tooltip content={<CustomTooltip />} offset={80} />
                        <Legend
                            wrapperStyle={{ width: "100%", fontSize: 12 }}
                            onClick={data => {
                                const raidId = Number((data.dataKey as string).split(".")[1])
                                setSelectedLine(old => (old === raidId ? null : raidId))
                            }}
                        />
                        {activeRaids.map(raidId => (
                            <Line
                                key={raidId}
                                dataKey={`population.${raidId}`}
                                name={getActivityDefinition(raidId)?.name ?? t("unknownRaid")}
                                type="natural"
                                stroke={colors[raidId] ?? "var(--foreground)"}
                                strokeWidth={raidId === selectedLine ? 5 : 1}
                                dot={false}
                                activeDot={{ r: 6, strokeWidth: 0 }}
                            />
                        ))}
                    </LineChart>
                </ResponsiveContainer>
            </div>
            <p className="text-subtle text-sm">{t("estimateNote")}</p>
        </div>
    )
})

const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
    const { locale } = useLocale()
    const { t } = useTranslations("analytics-population", population)
    if (active && payload?.length) {
        return (
            <div className="border-line-strong bg-panel rounded-md border px-3 py-2 text-sm tabular-nums">
                <p>{new Date(label as number).toLocaleString(locale)}</p>
                {payload
                    .toSorted((a, b) => b.value! - a.value!)
                    .map(p => (
                        <p key={p.dataKey} style={{ color: p.stroke }}>
                            {t("tooltipEntry", {
                                name: p.name ?? "",
                                value: formattedNumber(p.value ?? 0, locale)
                            })}
                        </p>
                    ))}
                <hr className="border-line my-1" />
                <p>
                    <strong>
                        {t("tooltipTotal", {
                            value: formattedNumber(
                                payload.reduce((acc, p) => acc + (p.value ?? 0), 0),
                                locale
                            )
                        })}
                    </strong>
                </p>
            </div>
        )
    }

    return null
}
