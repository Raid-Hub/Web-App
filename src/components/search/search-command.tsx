"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import Link from "~/components/Link"
import { VisitedEntryIcon } from "~/components/home/VisitedEntryIcon"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { usePlayerSearch } from "~/hooks/usePlayerSearch"
import { useLocalStorage } from "~/hooks/util/useLocalStorage"
import { bungieProfileIconUrl, getBungieDisplayName } from "~/lib/destiny"
import { formattedTimeSince } from "~/lib/presentation/dates"
import {
    RecentlyVisited,
    type VisitedPage,
    type VisitedVisual
} from "~/lib/storage/recentlyVisited"
import search from "~/messages/en/search.json"
import { type RaidHubPlayerInfo } from "~/services/raidhub/types"
import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator
} from "~/shad/command"
import { useSearchContext } from "./search-provider"

type SearchStore = {
    searchDate: string
} & RaidHubPlayerInfo

const defaultRecentSearchValue: SearchStore[] = []

export function SearchCommand() {
    const { t } = useTranslations("search", search)
    const [open, setOpen] = useSearchContext()
    const { value, setValue, clearQuery, results, isLoading, debouncedQuery } = usePlayerSearch()
    const [recentResults, setRecentResults] = useLocalStorage(
        "recentPlayerSearchesV2",
        defaultRecentSearchValue
    )
    const router = useRouter()
    const [visitedPages, setVisitedPages] = useState<VisitedPage[]>([])
    const [visuals, setVisuals] = useState<Record<string, VisitedVisual>>({})

    useEffect(() => {
        if (open) {
            setVisitedPages(RecentlyVisited.read())
            setVisuals(RecentlyVisited.readVisuals())
        }
    }, [open])

    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault()
                setOpen(open => !open)
            }
        }
        document.addEventListener("keydown", down)
        return () => {
            document.removeEventListener("keydown", down)
        }
    }, [setOpen])

    const createSelectHandler = useCallback(
        (player: Omit<SearchStore, "searchDate">) => () => {
            router.push(`/profile/${player.membershipId}`)
            setOpen(false)
            setRecentResults(prev => {
                const filtered = prev.filter(p => p.membershipId !== player.membershipId)
                filtered.unshift({ ...player, searchDate: new Date().toISOString() })
                return filtered.slice(0, 6)
            })
            clearQuery()
        },
        [clearQuery, setOpen, setRecentResults, router]
    )

    return (
        <CommandDialog
            title={t("title")}
            description={t("description")}
            open={open}
            onOpenChange={setOpen}
            className="md:min-w-[450px]"
            shouldFilter={false}>
            <CommandInput
                placeholder={t("placeholder")}
                value={value}
                onValueChange={setValue}
                loading={isLoading}
            />
            <CommandList className="h-100 max-h-100">
                {!isLoading && !!debouncedQuery && <CommandEmpty>{t("empty")}</CommandEmpty>}
                {!value && !!recentResults.length && (
                    <>
                        <CommandGroup heading={t("recentSearches")}>
                            {recentResults.map(player => (
                                <PlayerCommandItem
                                    key={player.membershipId}
                                    player={player}
                                    date={new Date(player.searchDate)}
                                    handleSelect={createSelectHandler(player)}
                                />
                            ))}
                        </CommandGroup>
                        <CommandSeparator />
                    </>
                )}

                {!value && !!visitedPages.length && (
                    <CommandGroup heading={t("recentlyVisited")}>
                        {visitedPages.map(page => (
                            <CommandItem
                                key={page.path}
                                value={`visited:${page.path}`}
                                className="gap-3"
                                onSelect={() => {
                                    router.push(page.path)
                                    setOpen(false)
                                }}>
                                <VisitedEntryIcon
                                    kind={page.kind}
                                    path={page.path}
                                    visual={visuals[page.path]}
                                />
                                <span>{RecentlyVisited.displayTitle(page)}</span>
                            </CommandItem>
                        ))}
                    </CommandGroup>
                )}

                {!!results.size && (
                    <CommandGroup heading={t("results")}>
                        {results.map(player => {
                            return (
                                <PlayerCommandItem
                                    key={player.membershipId}
                                    player={player}
                                    date={player.lastSeen ? new Date(player.lastSeen) : null}
                                    handleSelect={createSelectHandler(player)}
                                />
                            )
                        })}
                    </CommandGroup>
                )}
            </CommandList>
        </CommandDialog>
    )
}

const PlayerCommandItem = ({
    player,
    date,
    handleSelect
}: {
    player: Omit<RaidHubPlayerInfo, "lastSeen">
    date: Date | null
    handleSelect: () => void
}) => {
    const { locale } = useLocale()

    return (
        <CommandItem
            className="gap-3"
            key={player.membershipId}
            value={`${player.bungieGlobalDisplayName}#${player.bungieGlobalDisplayNameCode}:${player.membershipId}`}
            onSelect={() => {
                handleSelect()
            }}
            asChild>
            <Link href={`/profile/${player.membershipId}`}>
                <Image
                    src={bungieProfileIconUrl(player.iconPath)}
                    alt={getBungieDisplayName(player)}
                    className="size-8"
                    unoptimized
                    width={96}
                    height={96}
                />
                <div>
                    <div>
                        {player.bungieGlobalDisplayName}
                        <span className="text-muted-foreground">
                            #{player.bungieGlobalDisplayNameCode}
                        </span>
                    </div>
                    {date && (
                        <div className="text-muted-foreground text-xs">
                            {formattedTimeSince(date, locale)}
                        </div>
                    )}
                </div>
            </Link>
        </CommandItem>
    )
}
