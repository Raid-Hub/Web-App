"use client"

import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { toMediumDateString } from "~/lib/presentation/dates"
import { formattedNumber } from "~/lib/presentation/formatting"
import { type SharedHistory } from "~/lib/profile/SharedHistory"
import { cn } from "~/lib/tw"
import profileTogether from "~/messages/en/profile-together.json"

export const TogetherSummary = ({ history }: { history: SharedHistory }) => {
    const { t } = useTranslations("profile-together", profileTogether)
    const { locale } = useLocale()
    const stats = history.stats()
    const date = (value: string | null) =>
        value ? toMediumDateString(new Date(value), locale) : ""

    const items = [
        { label: t("summary.clears"), value: formattedNumber(stats.clears, locale), accent: true },
        { label: t("summary.raids"), value: formattedNumber(stats.raids, locale), accent: true },
        { label: t("summary.first"), value: date(stats.first) },
        { label: t("summary.latest"), value: date(stats.latest) }
    ]

    return (
        <dl className="border-rule bg-rule grid grid-cols-2 gap-px border md:grid-cols-4">
            {items.map(item => (
                <div key={item.label} className="bg-deep px-4 py-3">
                    <dt className="text-subtle text-xs font-semibold tracking-wider uppercase">
                        {item.label}
                    </dt>
                    <dd
                        className={cn(
                            "text-lg font-bold tabular-nums md:text-2xl",
                            item.accent && "text-raidhub"
                        )}>
                        {item.value}
                    </dd>
                </div>
            ))}
        </dl>
    )
}
