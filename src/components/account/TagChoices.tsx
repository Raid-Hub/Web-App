"use client"

import { ChevronDown } from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useGetCharacterClass } from "~/hooks/pgcr/useCharacterClass"
import { useRaidTagRules } from "~/hooks/profile/useRaidTags"
import { useTagCandidateTeam, useTagCandidateTeams } from "~/hooks/profile/useTagCandidateTeam"
import { useAttributedRaidName } from "~/hooks/useAttributedRaidName"
import { useDebounce } from "~/hooks/util/useDebounce"
import { getBungieDisplayName } from "~/lib/destiny"
import { secondsToHMS } from "~/lib/presentation/formatting"
import { TagChoiceListing, type TagChoice } from "~/lib/profile/TagChoiceListing"
import { TagClearSearch } from "~/lib/profile/TagClearSearch"
import { trpc } from "~/lib/trpc"
import { cn } from "~/lib/tw"
import accountTags from "~/messages/en/account-tags.json"
import { useRaidHubActivities } from "~/services/raidhub/hooks"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { Input } from "~/shad/input"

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
                    <RaidGroup
                        key={raidId}
                        name={getActivityDefinition(raidId)?.name}
                        tagCount={tags.length}>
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
                    </RaidGroup>
                ))}
            </ul>
        </div>
    )
}

function RaidGroup({
    name,
    tagCount,
    children
}: {
    name: string | undefined
    tagCount: number
    children: ReactNode
}) {
    const { t } = useTranslations("account-tags", accountTags)
    const [open, setOpen] = useState(false)

    return (
        <li className="flex flex-col gap-2">
            <h3>
                <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpen(v => !v)}
                    className="border-line hover:bg-raise flex w-full items-center justify-between gap-2 border px-3 py-2 text-left">
                    <span className="text-base font-semibold">{name}</span>
                    <span className="text-muted-foreground flex items-center gap-2 text-xs">
                        {t(tagCount === 1 ? "tagsOne" : "tagsOther", { count: tagCount })}
                        <ChevronDown
                            className={cn("size-4 transition-transform", open && "rotate-180")}
                            aria-hidden
                        />
                    </span>
                </button>
            </h3>
            {open && <ul className="flex flex-col gap-3">{children}</ul>}
        </li>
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
    const [query, setQuery] = useState("")
    const [debouncedQuery] = useDebounce(query, 300)
    const getCharacterClass = useGetCharacterClass()
    const isSearching = debouncedQuery.trim() !== ""
    const teams = useTagCandidateTeams(
        useMemo(() => choice.candidates.map(c => c.instanceId), [choice.candidates]),
        isSearching
    )
    const search = useMemo(
        () => new TagClearSearch(destinyMembershipId, hash => getCharacterClass(hash)[1]),
        [destinyMembershipId, getCharacterClass]
    )
    const found = search.search(choice.candidates, teams, debouncedQuery)
    const label = useAttributedRaidName(choice.selected, {
        excludeRaidName: true,
        includeFresh: true
    })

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
            {!choice.isOnlyClear && (
                <Input
                    type="search"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder={t("searchClears")}
                    aria-label={t("searchClears")}
                />
            )}
            {isSearching && found.loaded < found.total && (
                <p className="text-muted-foreground text-xs">
                    {t("searchingTeams", { loaded: found.loaded, total: found.total })}
                </p>
            )}
            {found.noMatch && <p className="text-muted-foreground text-xs">{t("noMatches")}</p>}
            <ul className="flex flex-col gap-2">
                {found.visible.map(candidate => (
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
    const [seen, setSeen] = useState(false)
    const rowRef = useRef<HTMLLIElement>(null)

    useEffect(() => {
        const node = rowRef.current
        if (!node || seen) return
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) setSeen(true)
        })
        observer.observe(node)
        return () => observer.disconnect()
    }, [seen])

    return (
        <li
            ref={rowRef}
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
            {seen && (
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
