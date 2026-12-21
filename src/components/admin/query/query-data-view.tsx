"use client"

import { type UseMutationResult } from "@tanstack/react-query"
import Link from "next/link"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import {
    type RaidHubAdminQueryBody,
    type RaidHubAdminQueryResponse,
    type RaidHubErrorSchema
} from "~/services/raidhub/types"
import { o } from "~/util/o"
import { secondsToHMS } from "~/util/presentation/formatting"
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
                    <div className="bg-[#f8d7da] px-5 py-3 text-[#721c24]">
                        <h3>SQL Error</h3>
                        <p>
                            <strong>Name:</strong> {cause.name}
                        </p>
                        {cause.code && (
                            <p>
                                <strong>Code: </strong>
                                <Link
                                    href={`https://www.postgresql.org/docs/current/errcodes-appendix.html#:~:text=${cause.code}`}
                                    target="_blank"
                                    style={{
                                        color: "unset"
                                    }}>
                                    <u>{cause.code}</u>
                                </Link>
                            </p>
                        )}
                        {cause.line && cause.position && (
                            <p>
                                <strong>Line:</strong> {cause.line.slice(0, cause.position - 1)}
                                <span
                                    style={{
                                        fontWeight: "bold",
                                        backgroundColor: "yellow"
                                    }}>
                                    {cause.line[cause.position - 1]}
                                </span>
                                {cause.line.slice(cause.position)}
                            </p>
                        )}
                    </div>
                )
            } else {
                return (
                    <div className="bg-[#f8d7da] px-5 py-3 text-[#721c24]">
                        {mutation.error.errorCode}
                    </div>
                )
            }
        }
        return (
            <div className="bg-[#f8d7da] px-5 py-3 text-[#721c24]">
                {"An error occurred"} {(mutation.error as Error).message}
            </div>
        )
    }
    if (mutation.isSuccess) {
        if (mutation.data.type === "HIGH COST") {
            return (
                <div className="text-[yellow]">
                    <div>Warning: High Query Cost</div>Estimated Query duration:{" "}
                    <b>{secondsToHMS(mutation.data.estimatedDuration, false)}</b>
                </div>
            )
        }
        if (mutation.data.type === "EXPLAIN") {
            return (
                <div className="border-line-dark/60 bg-surface-dark/60 relative w-max max-w-full overflow-auto border p-2">
                    <pre>{mutation.data.data.join("\n")}</pre>
                </div>
            )
        } else if (!mutation.data.data.length) {
            return (
                <div className="border-line-dark/60 bg-surface-dark/60 relative w-max max-w-full overflow-auto border p-2">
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
