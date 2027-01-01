"use client"

import { useMutation } from "@tanstack/react-query"
import { getGroupsForMember } from "bungie-net-core/endpoints/GroupV2"
import { Command as CommandPrimitive } from "cmdk"
import { Loader2, Search } from "lucide-react"
import Image from "next/image"
import { useRef, useState } from "react"
import Link from "~/components/Link"
import { ClanBannerComponent } from "~/components/clan/ClanBanner"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useBungieClient } from "~/components/providers/session/BungieClientProvider"
import { usePlayerSearch } from "~/hooks/usePlayerSearch"
import { useClickOutside } from "~/hooks/util/useClickOutside"
import { useDebounce } from "~/hooks/util/useDebounce"
import { bungieProfileIconUrl, getBungieDisplayName } from "~/lib/destiny"
import { fixClanName } from "~/lib/destiny/fixClanName"
import { decodeHtmlEntities } from "~/lib/presentation/formatting"
import clans from "~/messages/en/clans.json"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import { parseClanLeaderboard } from "~/services/raidhub/clanLeaderboard"
import { getRaidHubApi } from "~/services/raidhub/common"
import {
    type ClanStatsColumns,
    type RaidHubLeaderboardClanResponse,
    type RaidHubPlayerInfo
} from "~/services/raidhub/types"
import { useClanSearch } from "~/services/raidhub/useClanSearch"
import { Command, CommandEmpty, CommandGroup, CommandItem, CommandList } from "~/shad/command"
import { YourClanButton } from "./YourClanButton"

type Clan = { groupId: string; name: string }
type Target = { clan: Clan } | { player: RaidHubPlayerInfo }

export const ClanSearch = (props: {
    column: ClanStatsColumns
    count: number
    onFound: (
        groupId: string,
        page: number,
        entries: RaidHubLeaderboardClanResponse["entries"]
    ) => void
}) => {
    const { t } = useTranslations("clans", clans)
    const bungieClient = useBungieClient()
    const players = usePlayerSearch()
    const query = players.value.trim()
    const [debouncedQuery] = useDebounce(query, 175)
    const clanSearch = useClanSearch(debouncedQuery)
    const [isOpen, setIsOpen] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)

    useClickOutside(containerRef, () => setIsOpen(false), { lockout: 100, enabled: isOpen })

    const clanOf = async (player: RaidHubPlayerInfo): Promise<Clan | null> => {
        const { Response } = await getGroupsForMember(bungieClient, {
            membershipId: player.membershipId,
            membershipType: player.membershipType,
            filter: 0,
            groupType: 1
        })
        return Response.results[0]?.group ?? null
    }

    const locate = useMutation({
        mutationFn: async (target: Target) => {
            const clan = "clan" in target ? target.clan : await clanOf(target.player)
            if (!clan) return { clan: null, found: null }

            try {
                const { response } = await getRaidHubApi("/leaderboard/clan", null, {
                    column: props.column,
                    count: props.count,
                    search: clan.groupId
                })
                const found = parseClanLeaderboard(response, 1)
                // A bare array means the API ignored `search`
                return { clan, found: found.paged ? found : null }
            } catch (error) {
                if (
                    error instanceof RaidHubError &&
                    error.errorCode === "ClanNotOnLeaderboardError"
                ) {
                    return { clan, found: null }
                }
                throw error
            }
        }
    })

    const find = (target: Target) => {
        setIsOpen(false)
        locate.mutate(target, {
            onSuccess: ({ clan, found }) => {
                if (clan && found) props.onFound(clan.groupId, found.page, found.entries)
            }
        })
    }

    const clanResults = query ? (clanSearch.data ?? []) : []
    const playerResults = [...players.results.values()].slice(0, 5)
    const isLoading =
        players.isLoading || clanSearch.isFetching || locate.isLoading || query !== debouncedQuery
    const error = locate.error ?? clanSearch.error
    const missed = locate.data && !locate.data.found ? locate.data : null

    return (
        <div className="mb-3 flex flex-wrap items-start gap-2">
            <div ref={containerRef} className="relative w-full max-w-sm">
                <Command
                    shouldFilter={false}
                    label={t("search.label")}
                    className="h-auto overflow-visible bg-transparent"
                    onKeyDown={event => {
                        if (event.key === "Escape") setIsOpen(false)
                    }}>
                    <div className="border-input focus-within:border-ring flex h-9 items-center gap-2 border px-3">
                        {isLoading && query ? (
                            <Loader2 className="size-4 shrink-0 animate-spin" />
                        ) : (
                            <Search className="size-4 shrink-0 opacity-50" />
                        )}
                        <CommandPrimitive.Input
                            placeholder={t("search.placeholder")}
                            value={players.value}
                            onFocus={() => setIsOpen(true)}
                            onValueChange={value => {
                                players.setValue(value)
                                locate.reset()
                                setIsOpen(true)
                            }}
                            className="placeholder:text-muted-foreground w-full bg-transparent text-sm outline-hidden"
                        />
                    </div>
                    {isOpen && !!query && (
                        <CommandList className="border-line-strong bg-popover absolute top-full z-20 mt-1 w-full border">
                            {!isLoading && <CommandEmpty>{t("search.empty")}</CommandEmpty>}
                            {!!clanResults.length && (
                                <CommandGroup heading={t("search.clans")}>
                                    {clanResults.map(clan => (
                                        <CommandItem
                                            key={clan.groupId}
                                            value={`clan:${clan.groupId}`}
                                            onSelect={() => find({ clan })}>
                                            <ClanBannerComponent
                                                id={`search-${clan.groupId}`}
                                                data={clan.clanBannerData}
                                                sx={2}
                                            />
                                            <span className="truncate">{clan.name}</span>
                                            <span className="text-muted-foreground">{`[${clan.callSign}]`}</span>
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            )}
                            {!!playerResults.length && (
                                <CommandGroup heading={t("search.players")}>
                                    {playerResults.map(player => (
                                        <CommandItem
                                            key={player.membershipId}
                                            value={`player:${player.membershipId}`}
                                            onSelect={() => find({ player })}>
                                            <Image
                                                src={bungieProfileIconUrl(player.iconPath)}
                                                alt=""
                                                width={32}
                                                height={32}
                                                unoptimized
                                            />
                                            <span className="truncate">
                                                {getBungieDisplayName(player)}
                                            </span>
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            )}
                        </CommandList>
                    )}
                </Command>
                {missed && (
                    <p role="alert" className="text-muted-foreground mt-2 text-sm">
                        {missed.clan ? (
                            <>
                                {t("search.notRanked", {
                                    name: decodeHtmlEntities(fixClanName(missed.clan.name))
                                })}{" "}
                                <Link
                                    href={`/clan/${missed.clan.groupId}`}
                                    className="text-foreground underline">
                                    {t("search.openClan")}
                                </Link>
                            </>
                        ) : (
                            locate.variables &&
                            "player" in locate.variables &&
                            t("search.noClan", {
                                name: getBungieDisplayName(locate.variables.player)
                            })
                        )}
                    </p>
                )}
                {!!error && (
                    <p role="alert" className="text-muted-foreground mt-2 text-sm">
                        {t("error", { message: (error as Error).message })}
                    </p>
                )}
            </div>
            <YourClanButton onPick={clan => find({ clan })} />
        </div>
    )
}
