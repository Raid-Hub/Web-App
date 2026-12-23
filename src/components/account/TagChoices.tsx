"use client"

import Link from "next/link"
import { useMemo } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useRaidTagRules } from "~/hooks/profile/useRaidTags"
import { useAttributedRaidName } from "~/hooks/useAttributedRaidName"
import { TagChoiceListing, type TagChoice } from "~/lib/profile/TagChoiceListing"
import { trpc } from "~/lib/trpc"
import { cn } from "~/lib/tw"
import accountTags from "~/messages/en/account-tags.json"
import { useRaidHubActivities } from "~/services/raidhub/hooks"
import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"

type Props = {
    destinyMembershipId: string
}

export function TagChoices({ destinyMembershipId }: Props) {
    const { t } = useTranslations("account-tags", accountTags)
    const { listedRaidIds } = useRaidHubManifest()
    const rules = useRaidTagRules()
    const utils = trpc.useUtils()

    const membershipIds = useMemo(() => [destinyMembershipId], [destinyMembershipId])
    const { activities, isLoading } = useRaidHubActivities(membershipIds)

    const { data: overrides } = trpc.profile.getUnique.useQuery(
        { destinyMembershipId },
        { select: data => data?.tagInstanceOverrides }
    )

    const save = trpc.user.updateProfile.useMutation({
        onSuccess: () => utils.profile.getUnique.invalidate({ destinyMembershipId })
    })

    const choices = useMemo(
        () =>
            overrides
                ? new TagChoiceListing(rules).forRaids(
                      listedRaidIds,
                      Array.from(activities.values()),
                      overrides
                  )
                : null,
        [rules, listedRaidIds, activities, overrides]
    )

    if (isLoading || !choices) {
        return <p className="text-muted-foreground text-sm">{t("loading")}</p>
    }
    if (choices.length === 0) {
        return <p className="text-muted-foreground text-sm">{t("none")}</p>
    }

    return (
        <div className="flex flex-col gap-4">
            {save.isError && <Alert variant="error">{save.error.message}</Alert>}
            <ul className="flex flex-col gap-4">
                {choices.map(choice => (
                    <TagChoiceRow
                        key={`${choice.raidId}-${choice.category}`}
                        choice={choice}
                        isSaving={save.isLoading}
                        onChoose={instanceId =>
                            save.mutate({
                                destinyMembershipId,
                                data: {
                                    tagInstanceOverride: {
                                        raidId: choice.raidId,
                                        category: choice.category,
                                        instanceId
                                    }
                                }
                            })
                        }
                    />
                ))}
            </ul>
        </div>
    )
}

function TagChoiceRow({
    choice,
    isSaving,
    onChoose
}: {
    choice: TagChoice
    isSaving: boolean
    onChoose: (instanceId: string | null) => void
}) {
    const { t } = useTranslations("account-tags", accountTags)
    const { getActivityDefinition } = useRaidHubManifest()
    const label = useAttributedRaidName(choice.selected, {
        excludeRaidName: true,
        includeFresh: true
    })

    return (
        <li className="border-line flex flex-col gap-2 border p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold uppercase">
                    {getActivityDefinition(choice.raidId)?.name} · {label}
                </h3>
                {choice.isOverridden && (
                    <Button
                        variant="ghost"
                        size="sm"
                        disabled={isSaving}
                        onClick={() => onChoose(null)}>
                        {t("useAutomatic")}
                    </Button>
                )}
            </div>
            <ul className="flex max-h-72 flex-col gap-2 overflow-y-auto">
                {choice.candidates.map(candidate => {
                    const isSelected = candidate.instanceId === choice.selected.instanceId
                    const isAutomatic = candidate.instanceId === choice.automatic.instanceId
                    return (
                        <li
                            key={candidate.instanceId}
                            className={cn(
                                "border-line flex flex-wrap items-center justify-between gap-2 border p-2 text-sm",
                                isSelected && "border-foreground bg-white/5"
                            )}>
                            <Link
                                href={`/pgcr/${candidate.instanceId}`}
                                className="text-hyperlink hover:underline">
                                {t(isAutomatic ? "clearSummaryAutomatic" : "clearSummary", {
                                    date: new Date(candidate.dateCompleted).toLocaleDateString(),
                                    players: t(
                                        candidate.playerCount === 1 ? "playersOne" : "playersOther",
                                        { count: candidate.playerCount }
                                    )
                                })}
                            </Link>
                            <Button
                                size="sm"
                                variant={isSelected ? "secondary" : "outline"}
                                aria-pressed={isSelected}
                                disabled={isSaving || isSelected}
                                onClick={() => onChoose(candidate.instanceId)}>
                                {isSelected ? t("inUse") : t("use")}
                            </Button>
                        </li>
                    )
                })}
            </ul>
        </li>
    )
}
