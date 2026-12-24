"use client"

import { type ReactNode } from "react"
import Link from "~/components/Link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { AppearanceSettings, type DotKind } from "~/lib/storage/appearanceSettings"
import faq from "~/messages/en/faq.json"
import { PageHeader } from "~/shad/page-header"
import { LeaderboardUpdateAnswer } from "./leaderboard-update"
import { WFRAnswer } from "./wfr"

type FaqKey = keyof typeof faq

const DOT_ROWS: {
    title: FaqKey
    description: FaqKey
    dot?: DotKind
    className?: string
}[] = [
    { title: "dotSuccessTitle", description: "dotSuccessDescription", dot: "success" },
    { title: "dotFailTitle", description: "dotFailDescription", dot: "fail" },
    { title: "dotFlawlessTitle", description: "dotFlawlessDescription", dot: "flawless" },
    { title: "dotTaxiTitle", description: "dotTaxiDescription", dot: "taxi" },
    { title: "dotBlacklistedTitle", description: "dotBlacklistedDescription", dot: "blacklisted" },
    {
        title: "dotOutlineTitle",
        description: "dotOutlineDescription",
        className: "text-foreground border-line-strong rounded-full border"
    },
    { title: "dotLowmanTitle", description: "dotLowmanDescription", className: "text-white-500" },
    { title: "dotSoloTitle", description: "dotSoloDescription", className: "text-white-400" },
    { title: "dotContestTitle", description: "dotContestDescription", className: "text-white-400" }
]

const TIER_ROWS: { name: string; detail: FaqKey }[] = [
    { name: "Top 500", detail: "tierTop500Detail" },
    { name: "Grandmaster", detail: "tierGrandmasterDetail" },
    { name: "Master", detail: "tierMasterDetail" },
    { name: "Diamond", detail: "tierDiamondDetail" },
    { name: "Platinum", detail: "tierPlatinumDetail" },
    { name: "Gold", detail: "tierGoldDetail" },
    { name: "Silver", detail: "tierSilverDetail" },
    { name: "Bronze", detail: "tierBronzeDetail" },
    { name: "Iron", detail: "tierIronDetail" }
]

const FaqSection = (props: { question: string; children: ReactNode }) => (
    <section className="py-4">
        <h2 className="mb-2 text-lg font-semibold">{props.question}</h2>
        <div className="text-muted-foreground space-y-2 text-sm leading-relaxed">
            {props.children}
        </div>
    </section>
)

export const Faqs = () => {
    const { t, rich } = useTranslations("faq", faq)
    return (
        <>
            <PageHeader label={t("label")} title={t("title")} description={t("description")} />
            <div className="divide-line border-line max-w-3xl divide-y border-y">
                <FaqSection question={t("dotsQuestion")}>
                    <ul className="list-disc space-y-1 pl-5">
                        {DOT_ROWS.map(({ title, description, dot, className }) => (
                            <li key={title}>
                                {rich("dotLine", {
                                    title: (
                                        <span
                                            className={`font-semibold ${className ?? ""}`}
                                            style={
                                                dot
                                                    ? { color: AppearanceSettings.dotPaint(dot) }
                                                    : undefined
                                            }>
                                            {t(title)}
                                        </span>
                                    ),
                                    description: t(description)
                                })}
                            </li>
                        ))}
                    </ul>
                </FaqSection>
                <FaqSection question={t("wfrQuestion")}>
                    <WFRAnswer />
                </FaqSection>
                <FaqSection question={t("privateQuestion")}>
                    <p>
                        {rich("privateAnswer", {
                            settings: (
                                <Link
                                    href="https://www.bungie.net/7/en/User/Account/Privacy"
                                    className="text-hyperlink hover:underline">
                                    {t("privateSettingsLink")}
                                </Link>
                            ),
                            option: <i className="font-semibold">{t("privateOptionName")}</i>
                        })}
                    </p>
                </FaqSection>
                <FaqSection question={t("tiersQuestion")}>
                    <div className="space-y-3">
                        <p>{t("tiersIntro")}</p>
                        <ul className="list-disc space-y-1 pl-5">
                            {TIER_ROWS.map(({ name, detail }) => (
                                <li key={name}>
                                    {rich("tierLine", {
                                        name: <strong>{name}</strong>,
                                        detail: t(detail)
                                    })}
                                </li>
                            ))}
                        </ul>
                    </div>
                </FaqSection>
                <FaqSection question={t("freshQuestion")}>
                    <p>{t("freshAnswer")}</p>
                </FaqSection>
                <FaqSection question={t("diamondsQuestion")}>
                    <p>{t("diamondsAnswer")}</p>
                </FaqSection>
                <FaqSection question={t("riisQuestion")}>
                    <p>
                        {rich("riisAnswer", {
                            acronym: <strong>RIIS</strong>,
                            name: <em>{t("riisName")}</em>
                        })}
                    </p>
                </FaqSection>
                <FaqSection question={t("leaderboardQuestion")}>
                    <LeaderboardUpdateAnswer />
                </FaqSection>
                <FaqSection question={t("bugQuestion")}>
                    <p>
                        {rich("bugAnswer", {
                            discord: (
                                <Link
                                    href="https://discord.raidhub.io"
                                    className="text-hyperlink hover:underline">
                                    {t("bugDiscordLink")}
                                </Link>
                            ),
                            github: (
                                <Link
                                    href="https://github.com/Raid-Hub/Web-App/issues"
                                    className="text-hyperlink hover:underline">
                                    {t("bugGithubLink")}
                                </Link>
                            )
                        })}
                    </p>
                </FaqSection>
                <FaqSection question={t("dungeonQuestion")}>
                    <p>{t("dungeonAnswer")}</p>
                </FaqSection>
            </div>
        </>
    )
}
