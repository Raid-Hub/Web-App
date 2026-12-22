"use client"

import { type UseMutationResult } from "@tanstack/react-query"
import Link from "next/link"
import { o } from "~/lib/o"
import { secondsToHMS } from "~/lib/presentation/formatting"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import {
    type RaidHubAdminQueryBody,
    type RaidHubAdminQueryResponse,
    type RaidHubErrorSchema
} from "~/services/raidhub/types"
import { Alert } from "~/shad/alert"
import { SQLTable } from "./table/SQLTable"

export const DataView = ({
    title,
    mutation
}: {
    title: string
    mutation: UseMutationResult<RaidHubAdminQueryResponse, unknown, RaidHubAdminQueryBody>
}) => {
    if (mutation.isLoading) {
        return <div>Loading...</div>
    }
    if (mutation.isError) {
        if (mutation.error instanceof RaidHubError) {
            if (mutation.error.errorCode === "AdminQuerySyntaxError") {
                const cause = mutation.error.cause as RaidHubErrorSchema<"AdminQuerySyntaxError">
                return (
                    <Alert variant="error" className="flex-col gap-1">
                        <h3 className="text-lg font-semibold">SQL Error</h3>
                        <p>
                            <strong>Name:</strong> {cause.name}
                        </p>
                        {cause.code && (
                            <p>
                                <strong>Code: </strong>
                                <Link
                                    href={`https://www.postgresql.org/docs/current/errcodes-appendix.html#:~:text=${cause.code}`}
                                    target="_blank"
                                    className="underline">
                                    {cause.code}
                                </Link>
                            </p>
                        )}
                        {cause.line && cause.position && (
                            <p>
                                <strong>Line:</strong> {cause.line.slice(0, cause.position - 1)}
                                <span className="bg-status-warning font-bold text-black">
                                    {cause.line[cause.position - 1]}
                                </span>
                                {cause.line.slice(cause.position)}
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
                {"An error occurred"} {(mutation.error as Error).message}
            </Alert>
        )
    }
    if (mutation.isSuccess) {
        if (mutation.data.type === "HIGH COST") {
            return (
                <Alert variant="warning" className="flex-col gap-0">
                    <div>Warning: High Query Cost</div>
                    <div>
                        Estimated Query duration:{" "}
                        <b>{secondsToHMS(mutation.data.estimatedDuration, false)}</b>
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
                    {"No rows :("}
                </div>
            )
        } else {
            return (
                <SQLTable
                    title={title}
                    columnLabels={o.keys(mutation.data.data[0])}
                    rows={mutation.data.data}
                />
            )
        }
    }
    return null
}
