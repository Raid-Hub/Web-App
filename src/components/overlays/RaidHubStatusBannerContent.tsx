"use client"

import { type ReactNode } from "react"
import Link from "~/components/Link"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { formattedTimeSince, toTimeOfDayString, toTimestampString } from "~/lib/presentation/dates"
import { formattedNumber, secondsToString } from "~/lib/presentation/formatting"
import banners from "~/messages/en/banners.json"
import { Alert } from "~/shad/alert"

export type AtlasState =
    | {
          status: "loading"
      }
    | {
          status: "ok"
          lagSeconds: number
      }
    | {
          status: "paused"
          lastCompletedDate: Date
      }
    | {
          status: "warn"
          lagSeconds: number
          lastCompletedDate: Date
          estimatedCatchupDate: Date | null
      }
    | {
          status: "alert"
          lastCompletedDate: Date
          reason: string
      }
    | {
          status: "error"
          reason: string
      }

export type FloodgatesState =
    | {
          status: "loading"
      }
    | {
          status: "ok"
      }
    | {
          status: "closed"
          backlogSize: number
          incomingRate: number
      }
    | {
          status: "emptying"
          backlogSize: number
          resolveRate: number
          incomingRate: number
          estimatedCatchupDate: Date | null
      }
    | {
          status: "emptying2"
          backlogSize: number
          incomingRate: number
          resolveRate: number
          estimatedCatchupDate: Date | null
          currentLag: number
          lastCompletedDate: Date
      }
    | {
          status: "error"
          reason: string
      }

export const RaidHubAtlasBannerInner = (state: AtlasState) => {
    const { locale } = useLocale()
    const { t, rich, language } = useTranslations("banners", banners)
    switch (state.status) {
        case "ok":
        case "loading":
            return null
        case "paused":
            return (
                <RaidHubStatsBanner alertLevel="warn">
                    {rich("raidhubStatus.atlasPaused", {
                        time: <b>{toTimestampString(state.lastCompletedDate, locale)}</b>
                    })}
                </RaidHubStatsBanner>
            )
        case "warn":
            return (
                <RaidHubStatsBanner alertLevel="warn">
                    {rich("raidhubStatus.atlasBehind", {
                        delay: <b>{secondsToString(state.lagSeconds, language)}</b>
                    })}{" "}
                    {state.estimatedCatchupDate &&
                        state.estimatedCatchupDate.getTime() > Date.now() && (
                            <>
                                {rich("raidhubStatus.atlasEstimate", {
                                    time: (
                                        <b>
                                            {toTimeOfDayString(state.estimatedCatchupDate, locale)}
                                        </b>
                                    ),
                                    relative: formattedTimeSince(state.estimatedCatchupDate, locale)
                                })}{" "}
                            </>
                        )}
                    {t("raidhubStatus.apology")}
                </RaidHubStatsBanner>
            )
        case "alert":
            return (
                <RaidHubStatsBanner alertLevel="alert">
                    {rich("raidhubStatus.atlasOffline", {
                        reason: state.reason,
                        time: <b>{toTimestampString(state.lastCompletedDate, locale)}</b>
                    })}
                </RaidHubStatsBanner>
            )
        case "error":
            return (
                <RaidHubStatsBanner alertLevel="error">
                    {rich("raidhubStatus.atlasError", {
                        reason: state.reason,
                        discord: (
                            <Link
                                href="https://discord.raidhub.io"
                                className="[color:unset] underline">
                                {t("raidhubStatus.discordServer")}
                            </Link>
                        )
                    })}
                </RaidHubStatsBanner>
            )
    }
}

export const RaidHubFloodgatesBannerInner = (state: FloodgatesState) => {
    const { locale } = useLocale()
    const { t, rich } = useTranslations("banners", banners)

    const catchUp = (estimatedCatchupDate: Date | null) =>
        estimatedCatchupDate && (
            <>
                {" "}
                {rich("raidhubStatus.floodgatesCatchUp", {
                    time: <b>{toTimeOfDayString(estimatedCatchupDate, locale)}</b>,
                    relative: formattedTimeSince(estimatedCatchupDate, locale)
                })}
            </>
        )

    const unredacted = (backlogSize: number, resolveRate: number) =>
        rich("raidhubStatus.floodgatesUnredacted", {
            backlog: (
                <strong>
                    {t("raidhubStatus.floodgatesInstances", {
                        count: formattedNumber(backlogSize, locale, 0)
                    })}
                </strong>
            ),
            rate: (
                <strong>
                    {t("raidhubStatus.floodgatesRate", {
                        count: formattedNumber(resolveRate * 60, locale, 0)
                    })}
                </strong>
            )
        })

    switch (state.status) {
        case "ok":
        case "loading":
            return null
        case "closed":
            return (
                <RaidHubStatsBanner alertLevel="warn">
                    <p className="mb-2">{t("raidhubStatus.floodgatesWithheld")}</p>
                    <p>
                        {rich("raidhubStatus.floodgatesBacklog", {
                            backlog: (
                                <strong>{formattedNumber(state.backlogSize, locale, 0)}</strong>
                            ),
                            incoming: (
                                <strong>
                                    {t("raidhubStatus.floodgatesIncoming", {
                                        count: formattedNumber(state.incomingRate * 60, locale, 0)
                                    })}
                                </strong>
                            )
                        })}
                    </p>
                </RaidHubStatsBanner>
            )
        case "emptying":
            return (
                <RaidHubStatsBanner alertLevel="warn">
                    <p>
                        {unredacted(state.backlogSize, state.resolveRate)}
                        {catchUp(state.estimatedCatchupDate)}
                    </p>
                </RaidHubStatsBanner>
            )
        case "emptying2":
            return (
                <RaidHubStatsBanner alertLevel="warn">
                    <p>
                        {unredacted(state.backlogSize, state.resolveRate)}{" "}
                        {rich("raidhubStatus.floodgatesTerminated", {
                            time: (
                                <strong>
                                    {state.lastCompletedDate.toLocaleTimeString(locale, {
                                        timeZoneName: "short"
                                    })}
                                </strong>
                            )
                        })}
                        {catchUp(state.estimatedCatchupDate)}
                    </p>
                </RaidHubStatsBanner>
            )
    }
}

const RaidHubStatsBanner = (props: {
    alertLevel: "info" | "warn" | "alert" | "error"
    children: ReactNode
}) => (
    <Alert
        variant={
            props.alertLevel === "warn" ? "warning" : props.alertLevel === "info" ? "info" : "error"
        }
        className="p-2 tracking-[0.2px]">
        {props.children}
    </Alert>
)
