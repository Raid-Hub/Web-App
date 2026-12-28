"use client"

import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { VisitedEntryIcon } from "~/components/home/VisitedEntryIcon"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { usePlayerSearch } from "~/hooks/usePlayerSearch"
import {
    RecentlyVisited,
    type VisitedPage,
    type VisitedVisual
} from "~/lib/storage/recentlyVisited"
import search from "~/messages/en/search.json"
import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator
} from "~/shad/command"
import { PlayerCommandItem } from "./PlayerCommandItem"
import { useSearchContext } from "./search-provider"
import { useRecentPlayerSearches, type RecentPlayerSearch } from "./useRecentPlayerSearches"

export function SearchCommand() {
    const { t } = useTranslations("search", search)
    const [open, setOpen] = useSearchContext()
    const { value, setValue, clearQuery, results, isLoading, debouncedQuery } = usePlayerSearch()
    const { recentSearches: recentResults, rememberPlayer } = useRecentPlayerSearches()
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
        (player: Omit<RecentPlayerSearch, "searchDate">) => () => {
            router.push(`/profile/${player.membershipId}`)
            setOpen(false)
            rememberPlayer(player)
            clearQuery()
        },
        [clearQuery, setOpen, rememberPlayer, router]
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
