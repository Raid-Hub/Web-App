"use client"

import { ChevronDown } from "lucide-react"
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { CloudflareActivitySplash } from "~/components/CloudflareImage"
import Link from "~/components/Link"
import { useLocale } from "~/components/providers/LocaleManager"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useFormatLocale, useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useItemDefinition } from "~/hooks/dexie"
import { useGetCharacterClass } from "~/hooks/pgcr/useCharacterClass"
import { useRaidTagRules } from "~/hooks/profile/useRaidTags"
import { useTagCandidateTeam, useTagCandidateTeams } from "~/hooks/profile/useTagCandidateTeam"
import { useAttributedRaidName } from "~/hooks/useAttributedRaidName"
import { useDebounce } from "~/hooks/util/useDebounce"
import { bungieBannerEmblemUrl, bungieProfileIconUrl, getBungieDisplayName } from "~/lib/destiny"
import { teamPlayers } from "~/lib/pgcr/roster"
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
    const { activities, isLoading } = useRaidHubActivities(membershipIds, {
        areMembershipsFetched: true
    })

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
                        tags={tags}>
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
    tags,
    children
}: {
    name: string | undefined
    activityId: number
    versionId: number
    tags: readonly TagChoice[]
    children: ReactNode
}) {
    const [open, setOpen] = useState(false)

    return (
        <li className="flex flex-col gap-2">
            <h3>
                <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpen(v => !v)}
                    className="border-line relative flex min-h-20 w-full items-center justify-between gap-2 overflow-hidden border px-3 py-2 text-left">
                    <CloudflareActivitySplash
                        activityId={activityId}
                        versionId={versionId}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 960px, 100vw"
                        className="object-cover object-[center_30%] opacity-80"
                    />
                    <span className="from-background/95 via-background/60 absolute inset-0 bg-gradient-to-r to-transparent" />
                    <span className="relative flex min-w-0 flex-col gap-1">
                        <span className="text-lg font-extrabold text-white uppercase [text-shadow:2px_2px_2px_rgb(0_0_0/0.6)]">
                            {name}
                        </span>
                        <span className="flex flex-wrap gap-1">
                            {tags.map(choice => (
                                <TagPill key={choice.category} choice={choice} />
                            ))}
                        </span>
                    </span>
                    <ChevronDown
                        className={cn(
                            "relative size-5 shrink-0 transition-transform",
                            open && "rotate-180"
                        )}
                        aria-hidden
                    />
                </button>
            </h3>
            {open && <ul className="flex flex-col gap-3">{children}</ul>}
        </li>
    )
}

function TagPill({ choice }: { choice: TagChoice }) {
    const label = useAttributedRaidName(choice.selected, {
        excludeRaidName: true,
        includeFresh: true
    })

    return label ? (
        <span className="border-line flex items-center border bg-black/50 px-1.5 py-0.5 text-xs font-semibold tracking-wider whitespace-nowrap text-white uppercase">
            {label}
        </span>
    ) : null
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
    const others = useMemo(
        () => choice.candidates.filter(c => c.instanceId !== choice.selected.instanceId),
        [choice.candidates, choice.selected.instanceId]
    )
    const teams = useTagCandidateTeams(
        useMemo(() => others.map(c => c.instanceId), [others]),
        isSearching
    )
    const search = useMemo(
        () => new TagClearSearch(destinyMembershipId, hash => getCharacterClass(hash)[1]),
        [destinyMembershipId, getCharacterClass]
    )
    const found = search.search(others, teams, debouncedQuery)
    const example = search.example(useTagCandidateTeam(choice.selected.instanceId, true).data)
    const searchHint = example
        ? t("searchClearsExample", { teammate: example.name, className: example.className })
        : t("searchClearsPlain", { className: getCharacterClass(2271682572)[1] })
    const label = useAttributedRaidName(choice.selected, {
        excludeRaidName: true,
        includeFresh: true
    })

    return (
        <li className="border-line flex flex-col gap-2 border p-3">
            <div className="flex flex-wrap items-center gap-3">
                <h4>
                    <Badge variant="orange" className="uppercase">
                        {label}
                    </Badge>
                </h4>
                <span className="text-muted-foreground text-sm tabular-nums">
                    {t("options", {
                        count: choice.candidates.length
                    })}
                </span>
            </div>
            <ul>
                <CandidateRow
                    primary
                    candidate={choice.selected}
                    destinyMembershipId={destinyMembershipId}
                    isFirst={!choice.isOverridden}
                    isSaving={isSaving}
                    onChoose={() => onChoose(null)}
                />
            </ul>
            {!choice.isOnlyClear && (
                <Input
                    type="search"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder={searchHint}
                    aria-label={searchHint}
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
                        isFirst={candidate.instanceId === choice.first.instanceId}
                        isSaving={isSaving}
                        onChoose={() => onChoose(candidate.instanceId)}
                    />
                ))}
            </ul>
        </li>
    )
}

function CandidateRow({
    primary = false,
    candidate,
    destinyMembershipId,
    isFirst,
    isSaving,
    onChoose
}: {
    primary?: boolean
    candidate: RaidHubInstanceForPlayer
    destinyMembershipId: string
    isFirst: boolean
    isSaving: boolean
    onChoose: () => void
}) {
    const formatLocale = useFormatLocale()
    const { locale } = useLocale()
    const { t } = useTranslations("account-tags", accountTags)
    const [seen, setSeen] = useState(primary)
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
                primary && "border-foreground bg-white/5 p-3"
            )}>
            <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1">
                <div className="flex flex-col">
                    <span className="text-muted-foreground text-[10px] uppercase">
                        {t("duration")}
                    </span>
                    <Link
                        href={`/pgcr/${candidate.instanceId}`}
                        className="text-hyperlink text-base font-semibold tabular-nums hover:underline">
                        {secondsToHMS(candidate.duration, false, formatLocale).trim()}
                    </Link>
                </div>
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                    <div className="flex flex-col">
                        <span className="text-muted-foreground text-[10px] uppercase">
                            {t("completed")}
                        </span>
                        <time
                            dateTime={candidate.dateCompleted}
                            title={completed.toLocaleString(locale)}
                            className="text-muted-foreground text-sm tabular-nums">
                            {completed.toLocaleDateString(locale)}
                        </time>
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                        {candidate.flawless && <Badge variant="yellow">{t("flawless")}</Badge>}
                        {candidate.fresh && <Badge variant="green">{t("fresh")}</Badge>}
                        {isFirst && <Badge variant="grey">{t("first")}</Badge>}
                        {primary && !isFirst && <Badge variant="grey">{t("manual")}</Badge>}
                    </div>
                </div>
                {primary ? (
                    <div className="flex flex-wrap items-center justify-end gap-2">
                        <Badge variant="secondary">{t("inUse")}</Badge>
                        {!isFirst && (
                            <Button
                                size="sm"
                                variant="outline"
                                disabled={isSaving}
                                onClick={onChoose}>
                                {t("useFirst")}
                            </Button>
                        )}
                        <Link
                            href={`/pgcr/${candidate.instanceId}`}
                            className="text-hyperlink text-xs hover:underline">
                            {t("viewClear")}
                        </Link>
                    </div>
                ) : (
                    <Button size="sm" variant="outline" disabled={isSaving} onClick={onChoose}>
                        {t("use")}
                    </Button>
                )}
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

    const players = teamPlayers(data.players).toSorted(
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
