"use client"

import { memo } from "react"
import { usePageProps } from "~/components/PageWrapper"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import { type ProfileProps } from "~/lib/profile/types"
import profileFinder from "~/messages/en/profile-finder.json"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import { RETRIABLE_RAIDHUB_ERROR_CODES, useInstances } from "~/services/raidhub/useRaidHubInstances"
import { InstanceFinderForm } from "./InstanceFinderForm"
import { InstanceTable } from "./InstanceTable"

export const InstanceFinder = () => {
    const session = useSession()
    const { t } = useTranslations("profile-finder", profileFinder)

    return (
        <div className="w-full max-w-full space-y-4">
            <h2 className="text-lg font-semibold">{t("title")}</h2>
            <p className="text-muted-foreground text-sm">{t("intro")}</p>
            {session.status === "loading" ? <p>{t("loading")}</p> : <InstanceFinderInternal />}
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
