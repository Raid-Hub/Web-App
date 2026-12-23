"use client"

import { ChevronDown } from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { CloudflareActivitySplash } from "~/components/CloudflareImage"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useItemDefinition } from "~/hooks/dexie"
import { useGetCharacterClass } from "~/hooks/pgcr/useCharacterClass"
import { useRaidTagRules } from "~/hooks/profile/useRaidTags"
import { useTagCandidateTeam, useTagCandidateTeams } from "~/hooks/profile/useTagCandidateTeam"
import { useAttributedRaidName } from "~/hooks/useAttributedRaidName"
import { useDebounce } from "~/hooks/util/useDebounce"
import { bungieBannerEmblemUrl, bungieProfileIconUrl, getBungieDisplayName } from "~/lib/destiny"
import { secondsToHMS } from "~/lib/presentation/formatting"
import { TagChoiceListing, type TagChoice } from "~/lib/profile/TagChoiceListing"
import { TagClearSearch } from "~/lib/profile/TagClearSearch"
import { trpc } from "~/lib/trpc"
import { cn } from "~/lib/tw"
import accountTags from "~/messages/en/account-tags.json"
import { useRaidHubActivities } from "~/services/raidhub/hooks"
import {
    type RaidHubInstanceForPlayer,
    type RaidHubInstancePlayerExtended
} from "~/services/raidhub/types"
import { Alert } from "~/shad/alert"
import { Avatar, AvatarFallback, AvatarImage } from "~/shad/avatar"
import { Badge } from "~/shad/badge"
import { Button } from "~/shad/button"
import { CardBanner } from "~/shad/card"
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
                        activityId={raidId}
                        versionId={tags[0].selected.versionId}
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
    activityId,
    versionId,
    tagCount,
    children
}: {
    name: string | undefined
    activityId: number
    versionId: number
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
                    className="border-line relative flex h-16 w-full items-center justify-between gap-2 overflow-hidden border px-3 text-left">
                    <CloudflareActivitySplash
                        activityId={activityId}
                        versionId={versionId}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 960px, 100vw"
                        className="object-cover object-[center_30%] opacity-80"
                    />
                    <span className="from-background/95 via-background/60 absolute inset-0 bg-gradient-to-r to-transparent" />
                    <span className="relative text-base font-semibold">{name}</span>
                    <span className="text-muted-foreground relative flex items-center gap-2 text-xs">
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
                <h4>
                    <Badge variant="orange" className="uppercase">
                        {label}
                    </Badge>
                </h4>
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
    const completed = new Date(candidate.dateCompleted)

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
                "border-line flex flex-col gap-2 border p-2",
                isSelected && "border-foreground bg-white/5"
            )}>
            <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1">
                <div className="flex flex-col">
                    <span className="text-muted-foreground text-[10px] uppercase">
                        {t("duration")}
                    </span>
                    <Link
                        href={`/pgcr/${candidate.instanceId}`}
                        className="text-hyperlink text-base font-semibold tabular-nums hover:underline">
                        {secondsToHMS(candidate.duration, false).trim()}
                    </Link>
                </div>
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                    <div className="flex flex-col">
                        <span className="text-muted-foreground text-[10px] uppercase">
                            {t("completed")}
                        </span>
                        <time
                            dateTime={candidate.dateCompleted}
                            title={completed.toLocaleString()}
                            className="text-muted-foreground text-sm tabular-nums">
                            {completed.toLocaleDateString()}
                        </time>
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                        {candidate.flawless && <Badge variant="yellow">{t("flawless")}</Badge>}
                        {candidate.fresh && <Badge variant="green">{t("fresh")}</Badge>}
                        {isAutomatic && <Badge variant="grey">{t("automatic")}</Badge>}
                    </div>
                </div>
                {canChoose &&
                    (isSelected ? (
                        <Badge variant="secondary">{t("inUse")}</Badge>
                    ) : (
                        <Button size="sm" variant="outline" disabled={isSaving} onClick={onChoose}>
                            {t("use")}
                        </Button>
                    ))}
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
        <ul className="flex flex-col gap-1">
            {players.map(player => (
                <TeamPlayerLine
                    key={player.playerInfo.membershipId}
                    player={player}
                    isOwner={player.playerInfo.membershipId === destinyMembershipId}
                />
            ))}
        </ul>
    )
}

function TeamPlayerLine({
    player,
    isOwner
}: {
    player: RaidHubInstancePlayerExtended
    isOwner: boolean
}) {
    const { t } = useTranslations("account-tags", accountTags)
    const getCharacterClass = useGetCharacterClass()
    const emblemDefinition = useItemDefinition(player.characters[0]?.emblemHash ?? 0)
    const displayName = getBungieDisplayName(player.playerInfo, { excludeCode: true })

    return (
        <li>
            <CardBanner
                image={emblemDefinition ? bungieBannerEmblemUrl(emblemDefinition) : undefined}
                faded={!player.completed}
                className="border-line flex min-h-9 items-center gap-2 border px-2 py-1 text-sm">
                <Avatar className="size-6 shrink-0 rounded-sm">
                    <AvatarImage
                        src={bungieProfileIconUrl(emblemDefinition?.secondaryOverlay)}
                        alt=""
                    />
                    <AvatarFallback className="bg-raise rounded-sm text-xs">
                        {displayName.charAt(0).toLocaleUpperCase()}
                    </AvatarFallback>
                </Avatar>
                {isOwner ? (
                    <span className="min-w-0 flex-1 truncate font-semibold">
                        {t("yourCharacters")}
                    </span>
                ) : (
                    <Link
                        href={`/profile/${player.playerInfo.membershipId}`}
                        className="text-hyperlink min-w-0 flex-1 truncate hover:underline">
                        {getBungieDisplayName(player.playerInfo)}
                    </Link>
                )}
                <span className="flex shrink-0 items-center gap-1">
                    {player.characters.map(character => {
                        const [Icon, className] = getCharacterClass(character.classHash)
                        return (
                            <span
                                key={character.characterId}
                                title={className}
                                aria-label={className}
                                className="text-muted-foreground inline-flex">
                                <Icon className="size-5" />
                            </span>
                        )
                    })}
                </span>
            </CardBanner>
        </li>
    )
}
