"use client"

import { useLocale } from "~/components/providers/LocaleManager"
import { formattedNumber } from "~/lib/presentation/formatting"

export const StatBox = ({
    label,
    primaryValue,
    secondaryValue,
    aggLabel,
    rank
}: {
    label: string
    primaryValue: string
    secondaryValue?: string
    aggLabel: string
    rank?: number | null
}) => {
    const { locale } = useLocale()
    return (
        <div className="border-line flex flex-col gap-1 border-t pt-3">
            <h4 className="text-subtle text-xs font-semibold tracking-wider text-balance uppercase">
                {label}
            </h4>
            <div className="text-lg font-semibold tabular-nums">
                <span>{primaryValue}</span>
            </div>
            <div className="text-muted-foreground text-sm tabular-nums">
                {rank != null && <div>Rank #{formattedNumber(rank, locale, 0)}</div>}
                <div>
                    {secondaryValue ? (
                        <>
                            <span>{aggLabel}</span>: <span>{secondaryValue}</span>
                        </>
                    ) : (
                        <span>{aggLabel}</span>
                    )}
                </div>
            </div>
        </div>
    )
}
