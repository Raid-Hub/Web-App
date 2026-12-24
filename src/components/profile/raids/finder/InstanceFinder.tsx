"use client"

import { signIn } from "next-auth/react"
import { memo, useCallback } from "react"
import Link from "~/components/Link"
import { OptionalWrapper } from "~/components/OptionalWrapper"
import { usePageProps } from "~/components/PageWrapper"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import { type ProfileProps } from "~/lib/profile/types"
import profileFinder from "~/messages/en/profile-finder.json"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import { RETRIABLE_RAIDHUB_ERROR_CODES, useInstances } from "~/services/raidhub/useRaidHubInstances"
import { Button } from "~/shad/button"
import { InstanceFinderForm } from "./InstanceFinderForm"
import { InstanceTable } from "./InstanceTable"

export const InstanceFinder = () => {
    const { destinyMembershipId } = usePageProps<ProfileProps>()
    const session = useSession()
    const { t, rich } = useTranslations("profile-finder", profileFinder)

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
                            {rich("ownProfileOnly", {
                                link: (
                                    <OptionalWrapper
                                        condition={session.data?.primaryDestinyMembershipId}
                                        wrapper={({ value, children }) => (
                                            <Link href={`/profile/${value}?tab=finder`}>
                                                {children}
                                            </Link>
                                        )}>
                                        {t("ownProfile")}
                                    </OptionalWrapper>
                                )
                            })}
                        </p>
                    )
                }
            case "loading":
                return <p>{t("loading")}</p>
            case "unauthenticated":
                return (
                    <div>
                        <p>{t("loginRequired")}</p>
                        <Button
                            variant="outline"
                            size="sm"
                            className="mt-2"
                            onClick={() => {
                                void signIn("bungie")
                            }}>
                            {t("logIn")}
                        </Button>
                    </div>
                )
        }
    }, [destinyMembershipId, session, t, rich])

    return (
        <div className="w-full max-w-full space-y-4">
            <h2 className="text-lg font-semibold">{t("title")}</h2>
            <p className="text-muted-foreground text-sm">{t("intro")}</p>
            <Component />
        </div>
    )
}

const InstanceFinderInternal = memo(() => {
    const { destinyMembershipId } = usePageProps<ProfileProps>()
    const { mutate: queryInstances, ...state } = useInstances()
    const { t } = useTranslations("profile-finder", profileFinder)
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
                <h3 className="mt-6 mb-2 text-lg font-semibold">{t("results")}</h3>
                <div className="overflow-x-auto">
                    {state.isIdle && <p>{t("idle")}</p>}
                    {state.isLoading && <p>{t("loading")}</p>}
                    {state.isError && (
                        <p>
                            {t("error", {
                                message:
                                    state.error instanceof RaidHubError &&
                                    RETRIABLE_RAIDHUB_ERROR_CODES.has(state.error.errorCode)
                                        ? t("unavailable")
                                        : (state.error as Error).message
                            })}
                        </p>
                    )}
                    {state.isSuccess && state.data.length === 0 && <p>{t("noResults")}</p>}
                    {state.isSuccess && state.data.length > 0 && (
                        <InstanceTable instances={state.data} />
                    )}
                </div>
                {state.isSuccess && state.data.length >= 100 && <p>{t("capped")}</p>}
            </div>
        </div>
    )
})
InstanceFinderInternal.displayName = "InstanceFinderInternal"
