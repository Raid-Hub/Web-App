"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useGetCharacterClass } from "~/hooks/pgcr/useCharacterClass"
import { useRaidTagRules } from "~/hooks/profile/useRaidTags"
import { useTagCandidateTeam } from "~/hooks/profile/useTagCandidateTeam"
import { useAttributedRaidName } from "~/hooks/useAttributedRaidName"
import { getBungieDisplayName } from "~/lib/destiny"
import { secondsToHMS } from "~/lib/presentation/formatting"
import { TagChoiceListing, type TagChoice } from "~/lib/profile/TagChoiceListing"
import { trpc } from "~/lib/trpc"
import { cn } from "~/lib/tw"
import accountTags from "~/messages/en/account-tags.json"
import { useRaidHubActivities } from "~/services/raidhub/hooks"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"

const COLLAPSED_CANDIDATES = 8

type Props = {
    destinyMembershipId: string
}

export function TagChoices({ destinyMembershipId }: Props) {
    const { t } = useTranslations("account-tags", accountTags)
    const { listedRaidIds, getActivityDefinition } = useRaidHubManifest()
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

    const raids = choices.reduce<Array<{ raidId: number; tags: TagChoice[] }>>((groups, choice) => {
        const group = groups.find(g => g.raidId === choice.raidId)
        if (group) group.tags.push(choice)
        else groups.push({ raidId: choice.raidId, tags: [choice] })
        return groups
    }, [])

    return (
        <div className="flex flex-col gap-4">
            {save.isError && <Alert variant="error">{save.error.message}</Alert>}
            <ul className="flex flex-col gap-6">
                {raids.map(({ raidId, tags }) => (
                    <li key={raidId} className="flex flex-col gap-2">
                        <h3 className="text-base font-semibold">
                            {getActivityDefinition(raidId)?.name}
                        </h3>
                        <ul className="flex flex-col gap-3">
                            {tags.map(choice => (
                                <TagChoiceRow
                                    key={`${choice.raidId}-${choice.category}`}
                                    choice={choice}
                                    destinyMembershipId={destinyMembershipId}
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
                    </li>
                ))}
            </ul>
        </div>
    )
}

function TagChoiceRow({
    choice,
    destinyMembershipId,
    isSaving,
    onChoose
}: {
    choice: TagChoice
    destinyMembershipId: string
    isSaving: boolean
    onChoose: (instanceId: string | null) => void
}) {
    const { t } = useTranslations("account-tags", accountTags)
    const [showAll, setShowAll] = useState(false)
    const label = useAttributedRaidName(choice.selected, {
        excludeRaidName: true,
        includeFresh: true
    })
    const visible = showAll ? choice.candidates : choice.candidates.slice(0, COLLAPSED_CANDIDATES)

    return (
        <li className="border-line flex flex-col gap-2 border p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold uppercase">{label}</h4>
                {choice.isOnlyClear ? (
                    <span className="text-muted-foreground text-xs">{t("onlyClear")}</span>
                ) : (
                    choice.isOverridden && (
                        <Button
                            variant="ghost"
                            size="sm"
                            disabled={isSaving}
                            onClick={() => onChoose(null)}>
                            {t("useAutomatic")}
                        </Button>
                    )
                )}
            </div>
            <ul className="flex flex-col gap-2">
                {visible.map(candidate => (
                    <CandidateRow
                        key={candidate.instanceId}
                        candidate={candidate}
                        destinyMembershipId={destinyMembershipId}
                        isSelected={candidate.instanceId === choice.selected.instanceId}
                        isAutomatic={candidate.instanceId === choice.automatic.instanceId}
                        canChoose={!choice.isOnlyClear}
                        isSaving={isSaving}
                        onChoose={() => onChoose(candidate.instanceId)}
                    />
                ))}
            </ul>
            {choice.candidates.length > COLLAPSED_CANDIDATES && (
                <Button
                    variant="ghost"
                    size="sm"
                    className="self-start"
                    onClick={() => setShowAll(v => !v)}>
                    {showAll ? t("showFewer") : t("showAll", { count: choice.candidates.length })}
                </Button>
            )}
        </li>
    )
}

function CandidateRow({
    candidate,
    destinyMembershipId,
    isSelected,
    isAutomatic,
    canChoose,
    isSaving,
    onChoose
}: {
    candidate: RaidHubInstanceForPlayer
    destinyMembershipId: string
    isSelected: boolean
    isAutomatic: boolean
    canChoose: boolean
    isSaving: boolean
    onChoose: () => void
}) {
    const { t } = useTranslations("account-tags", accountTags)
    const [toggled, setToggled] = useState<boolean | null>(null)
    const isOpen = toggled ?? isSelected

    return (
        <li
            className={cn(
                "border-line flex flex-col gap-2 border p-2 text-sm",
                isSelected && "border-foreground bg-white/5"
            )}>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                    href={`/pgcr/${candidate.instanceId}`}
                    className="text-hyperlink hover:underline">
                    {t(isAutomatic ? "clearSummaryAutomatic" : "clearSummary", {
                        duration: secondsToHMS(candidate.duration, false).trim(),
                        date: new Date(candidate.dateCompleted).toLocaleDateString(),
                        players: t(candidate.playerCount === 1 ? "playersOne" : "playersOther", {
                            count: candidate.playerCount
                        })
                    })}
                </Link>
                <div className="flex flex-wrap items-center gap-2">
                    {candidate.flawless && (
                        <span className="text-muted-foreground text-xs">{t("flawless")}</span>
                    )}
                    {candidate.fresh && (
                        <span className="text-muted-foreground text-xs">{t("fresh")}</span>
                    )}
                    <Button
                        size="sm"
                        variant="ghost"
                        aria-expanded={isOpen}
                        onClick={() => setToggled(!isOpen)}>
                        {isOpen ? t("hideTeam") : t("showTeam")}
                    </Button>
                    {canChoose && (
                        <Button
                            size="sm"
                            variant={isSelected ? "secondary" : "outline"}
                            aria-pressed={isSelected}
                            disabled={isSaving || isSelected}
                            onClick={onChoose}>
                            {isSelected ? t("inUse") : t("use")}
                        </Button>
                    )}
                </div>
            </div>
            {isOpen && (
                <CandidateTeam
                    instanceId={candidate.instanceId}
                    destinyMembershipId={destinyMembershipId}
                />
            )}
        </li>
    )
}

function CandidateTeam({
    instanceId,
    destinyMembershipId
}: {
    instanceId: string
    destinyMembershipId: string
}) {
    const { t } = useTranslations("account-tags", accountTags)
    const getCharacterClass = useGetCharacterClass()
    const { data, isLoading, isError } = useTagCandidateTeam(instanceId, true)

    if (isLoading) {
        return <p className="text-muted-foreground text-xs">{t("loadingTeam")}</p>
    }
    if (isError || !data) {
        return <p className="text-muted-foreground text-xs">{t("teamError")}</p>
    }

    const players = data.players.toSorted(
        (a, b) =>
            Number(b.playerInfo.membershipId === destinyMembershipId) -
            Number(a.playerInfo.membershipId === destinyMembershipId)
    )

    return (
        <ul className="flex flex-col gap-1 text-xs">
            {players.map(player => {
                const isOwner = player.playerInfo.membershipId === destinyMembershipId
                return (
                    <li
                        key={player.playerInfo.membershipId}
                        className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        {isOwner ? (
                            <span className="font-semibold">{t("yourCharacters")}</span>
                        ) : (
                            <Link
                                href={`/profile/${player.playerInfo.membershipId}`}
                                className="text-hyperlink break-all hover:underline">
                                {getBungieDisplayName(player.playerInfo)}
                            </Link>
                        )}
                        <span className="flex flex-wrap items-center gap-2">
                            {player.characters.map(character => {
                                const [Icon, className] = getCharacterClass(character.classHash)
                                return (
                                    <span
                                        key={character.characterId}
                                        className="text-muted-foreground inline-flex items-center gap-1">
                                        <Icon className="size-4" aria-hidden />
                                        {isOwner && <span>{className}</span>}
                                        {!isOwner && <span className="sr-only">{className}</span>}
                                    </span>
                                )
                            })}
                        </span>
                    </li>
                )
            })}
        </ul>
    )
}
