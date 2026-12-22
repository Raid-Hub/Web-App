"use client"

import Link from "next/link"
import { memo, useCallback } from "react"
import { OptionalWrapper } from "~/components/OptionalWrapper"
import { usePageProps } from "~/components/PageWrapper"
import { useSession } from "~/hooks/app/useSession"
import { AuthClient } from "~/lib/auth/AuthClient"
import { type ProfileProps } from "~/lib/profile/types"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import { RETRIABLE_RAIDHUB_ERROR_CODES, useInstances } from "~/services/raidhub/useRaidHubInstances"
import { Button } from "~/shad/button"
import { InstanceFinderForm } from "./InstanceFinderForm"
import { InstanceTable } from "./InstanceTable"

export const InstanceFinder = () => {
    const { destinyMembershipId } = usePageProps<ProfileProps>()
    const session = useSession()

    const Component = useCallback(() => {
        switch (session.status) {
            case "authenticated":
                if (
                    session.data.user.profiles.some(
                        profile => destinyMembershipId === profile.destinyMembershipId
                    ) ||
                    session.data.user.role === "ADMIN"
                ) {
                    return <InstanceFinderInternal />
                } else {
                    return (
                        <p>
                            For privacy reasons, this feature is only available from{" "}
                            <OptionalWrapper
                                condition={session.data?.primaryDestinyMembershipId}
                                wrapper={({ value, children }) => (
                                    <Link href={`/profile/${value}?tab=finder`}>{children}</Link>
                                )}>
                                your own profile
                            </OptionalWrapper>
                        </p>
                    )
                }
            case "loading":
                return <p>Loading...</p>
            case "unauthenticated":
                return (
                    <div>
                        <p>You must be logged in to view this page.</p>
                        <Button
                            variant="outline"
                            size="sm"
                            className="mt-2"
                            onClick={() => {
                                AuthClient.signIn()
                            }}>
                            Log In
                        </Button>
                    </div>
                )
        }
    }, [destinyMembershipId, session])

    return (
        <div className="w-full max-w-full space-y-4">
            <h2 className="text-lg font-semibold">Instance Finder</h2>
            <p className="text-muted-foreground text-sm">
                This tool allows you to search for specific raids which you have participated in.
                Use the filters below to narrow down your search.
            </p>
            <Component />
        </div>
    )
}

const InstanceFinderInternal = memo(() => {
    const { destinyMembershipId } = usePageProps<ProfileProps>()
    const { mutate: queryInstances, ...state } = useInstances()
    return (
        <div>
            <div>
                <InstanceFinderForm
                    onSubmit={query =>
                        queryInstances({
                            query,
                            destinyMembershipId
                        })
                    }
                />
            </div>
            <div>
                <h3 className="mt-6 mb-2 text-lg font-semibold">Results</h3>
                <div className="overflow-x-auto">
                    {state.isIdle && <p>Enter your search criteria above to find instances.</p>}
                    {state.isLoading && <p>Loading...</p>}
                    {state.isError && (
                        <p>
                            Error:{" "}
                            {state.error instanceof RaidHubError &&
                            RETRIABLE_RAIDHUB_ERROR_CODES.has(state.error.errorCode)
                                ? "RaidHub is temporarily unavailable. Please try again in a moment."
                                : (state.error as Error).message}
                        </p>
                    )}
                    {state.isSuccess && state.data.length === 0 && <p>No instances found.</p>}
                    {state.isSuccess && state.data.length > 0 && (
                        <InstanceTable instances={state.data} />
                    )}
                </div>
                {state.isSuccess && state.data.length >= 100 && (
                    <p>
                        Didn&apos;t find what you were looking for? We cap the results at 100
                        instances. If you need more, please use the filters to narrow down your
                        search.
                    </p>
                )}
            </div>
        </div>
    )
})
InstanceFinderInternal.displayName = "InstanceFinderInternal"
