"use client"

import { type UseMutationResult } from "@tanstack/react-query"
import Link from "~/components/Link"
import { useFormatLocale, useTranslations } from "~/components/providers/SiteLanguageProvider"
import { o } from "~/lib/o"
import { secondsToHMS } from "~/lib/presentation/formatting"
import adminQuery from "~/messages/en/admin-query.json"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import {
    type RaidHubAdminQueryBody,
    type RaidHubAdminQueryResponse,
    type RaidHubErrorSchema
} from "~/services/raidhub/types"
import { Alert } from "~/shad/alert"
import { SQLTable } from "./table/SQLTable"

const API_ROW_LIMIT = 50

export const DataView = ({
    title,
    mutation
}: {
    title: string
    mutation: UseMutationResult<RaidHubAdminQueryResponse, unknown, RaidHubAdminQueryBody>
}) => {
    const formatLocale = useFormatLocale()
    const { t, rich } = useTranslations("admin-query", adminQuery)

    if (mutation.isLoading) {
        return <div>{t("loading")}</div>
    }
    if (mutation.isError) {
        if (mutation.error instanceof Error && mutation.error.name === "AbortError") {
            return <Alert variant="neutral">{t("queryCancelled")}</Alert>
        }
        if (mutation.error instanceof RaidHubError) {
            if (mutation.error.errorCode === "AdminQuerySyntaxError") {
                const cause = mutation.error.cause as RaidHubErrorSchema<"AdminQuerySyntaxError">
                return (
                    <Alert variant="error" className="flex-col gap-1">
                        <h3 className="text-lg font-semibold">{t("sqlErrorTitle")}</h3>
                        <p>
                            <strong>{t("sqlErrorNameLabel")}</strong> {cause.name}
                        </p>
                        {cause.code && (
                            <p>
                                <strong>{t("sqlErrorCodeLabel")}</strong>
                                <Link
                                    href={`https://www.postgresql.org/docs/current/errcodes-appendix.html#:~:text=${cause.code}`}
                                    target="_blank"
                                    className="underline">
                                    {cause.code}
                                </Link>
                            </p>
                        )}
                        {cause.position && (
                            <p>
                                <strong>{t("sqlErrorPositionLabel")}</strong>{" "}
                                {t("sqlErrorPositionValue", { position: cause.position })}
                            </p>
                        )}
                    </Alert>
                )
            } else {
                return <Alert variant="error">{mutation.error.errorCode}</Alert>
            }
        }
        return (
            <Alert variant="error">
                {t("errorOccurred")} {(mutation.error as Error).message}
            </Alert>
        )
    }
    if (mutation.isSuccess) {
        if (mutation.data.type === "HIGH COST") {
            return (
                <Alert variant="warning" className="flex-col gap-0">
                    <div>{t("highCostWarning")}</div>
                    <div>
                        {rich("estimatedDuration", {
                            duration: (
                                <b>
                                    {secondsToHMS(
                                        mutation.data.estimatedDuration,
                                        false,
                                        formatLocale
                                    )}
                                </b>
                            )
                        })}
                    </div>
                </Alert>
            )
        }
        if (mutation.data.type === "EXPLAIN") {
            return (
                <div className="border-line bg-panel relative w-full max-w-full overflow-auto border p-3 text-sm">
                    <pre>{mutation.data.data.join("\n")}</pre>
                </div>
            )
        } else if (!mutation.data.data.length) {
            return (
                <div className="border-line bg-panel relative w-full max-w-full overflow-auto border p-3 text-sm">
                    {t("noRows")}
                </div>
            )
        } else {
            return (
                <>
                    <p className="text-subtle mb-2 text-xs tabular-nums">
                        {mutation.data.data.length >= API_ROW_LIMIT
                            ? t("rowCountLimited", {
                                  count: mutation.data.data.length,
                                  limit: API_ROW_LIMIT
                              })
                            : t("rowCount", { count: mutation.data.data.length })}
                    </p>
                    <SQLTable
                        title={title}
                        columnLabels={o.keys(mutation.data.data[0])}
                        rows={mutation.data.data}
                    />
                </>
            )
        }
    }
    return null
}
