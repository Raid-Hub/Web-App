"use client"

import Link from "next/link"
import { type ReactNode } from "react"
import { useLocale } from "~/components/providers/LocaleManager"
import { formattedTimeSince, toTimeOfDayString, toTimestampString } from "~/lib/presentation/dates"
import { formattedNumber, secondsToString } from "~/lib/presentation/formatting"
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
    switch (state.status) {
        case "ok":
        case "loading":
            return null
        case "paused":
            return (
                <RaidHubStatsBanner alertLevel="warn">
                    {`RaidHub activity crawling is currently paused. Latest activity crawled at: `}
                    <b>{toTimestampString(state.lastCompletedDate, locale)}</b>
                </RaidHubStatsBanner>
            )
        case "warn":
            return (
                <RaidHubStatsBanner alertLevel="warn">
                    {`Warning: RaidHub activity crawling has fallen behind. Activites are currently delayed by `}
                    <b>{secondsToString(state.lagSeconds)}</b>
                    {`. `}
                    {state.estimatedCatchupDate &&
                        state.estimatedCatchupDate.getTime() > Date.now() && (
                            <>
                                {`We expect this issue to be resolved by `}
                                <b>{toTimeOfDayString(state.estimatedCatchupDate, locale)}</b>
                                {` (${formattedTimeSince(state.estimatedCatchupDate)}).`}
                            </>
                        )}

                    {`We apologize for the inconvenience.`}
                </RaidHubStatsBanner>
            )
        case "alert":
            return (
                <RaidHubStatsBanner alertLevel="alert">
                    {`Alert: No new activities are currently being added (${state.reason}). Latest activity crawled at: `}
                    <b>{toTimestampString(state.lastCompletedDate, locale)}</b>
                    {`. We apologize for the inconvenience and are working to resolve the issue.`}
                </RaidHubStatsBanner>
            )
        case "error":
            return (
                <RaidHubStatsBanner alertLevel="error">
                    {`An error occurred while checking RaidHub's status: ${state.reason}. Activity crawling may be paused. Please let us know in our `}
                    <Link href="https://discord.raidhub.io" className="[color:unset] underline">
                        Discord server
                    </Link>
                    {` if you continue to experience issues.`}
                </RaidHubStatsBanner>
            )
    }
}

export const RaidHubFloodgatesBannerInner = (state: FloodgatesState) => {
    const { locale } = useLocale()
    switch (state.status) {
        case "ok":
        case "loading":
            return null
        case "closed":
            return (
                <RaidHubStatsBanner alertLevel="warn">
                    <p className="mb-2">
                        Warning: Some PGCRs are currently being withheld/redacted by Bungie. This is
                        normal and expected. They will become available when Bungie unblocks them in
                        the API.
                    </p>
                    <p>
                        The backlog size is currently{" "}
                        <strong>{formattedNumber(state.backlogSize, locale, 0)}</strong> with an
                        additional{" "}
                        <strong>
                            {formattedNumber(state.incomingRate * 60, locale, 0)} instances coming
                            in every minute.
                        </strong>
                    </p>
                </RaidHubStatsBanner>
            )
        case "emptying":
            return (
                <RaidHubStatsBanner alertLevel="warn">
                    <p>
                        Warning: Bungie recently unredacted a batch of PGCRs. We are currently
                        processing a backlog of{" "}
                        <strong>{formattedNumber(state.backlogSize, locale, 0)} instances</strong>{" "}
                        at a rate of{" "}
                        <strong>
                            {formattedNumber(state.resolveRate * 60, locale, 0)} instances per
                            minute.
                        </strong>
                        {state.estimatedCatchupDate && (
                            <>
                                {" "}
                                We expect to be fully caught up by{" "}
                                <b>{toTimeOfDayString(state.estimatedCatchupDate, locale)}</b> (
                                {formattedTimeSince(state.estimatedCatchupDate)})
                            </>
                        )}
                    </p>
                </RaidHubStatsBanner>
            )
        case "emptying2":
            return (
                <RaidHubStatsBanner alertLevel="warn">
                    <p>
                        Warning: Bungie recently unredacted a batch of PGCRs. We are currently
                        processing a backlog of{" "}
                        <strong>{formattedNumber(state.backlogSize, locale, 0)} instances</strong>{" "}
                        at a rate of{" "}
                        <strong>
                            {formattedNumber(state.resolveRate * 60, locale, 0)} instances per
                            minute.
                        </strong>{" "}
                        The most recent activity crawled was terminated at{" "}
                        <strong>
                            {state.lastCompletedDate.toLocaleTimeString(locale, {
                                timeZoneName: "short"
                            })}
                            .
                        </strong>
                        {state.estimatedCatchupDate && (
                            <>
                                {" "}
                                We expect to be fully caught up by{" "}
                                <b>{toTimeOfDayString(state.estimatedCatchupDate, locale)}</b> (
                                {formattedTimeSince(state.estimatedCatchupDate)})
                            </>
                        )}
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
