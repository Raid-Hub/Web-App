"use client"

import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { VisitedEntryIcon } from "~/components/home/VisitedEntryIcon"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { usePlayerSearch } from "~/hooks/usePlayerSearch"
import { formattedTimeSince } from "~/lib/presentation/dates"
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
    CommandList
} from "~/shad/command"
import { PlayerCommandItem } from "./PlayerCommandItem"
import { useSearchContext } from "./search-provider"
import { useRecentPlayerSearches, type RecentPlayerSearch } from "./useRecentPlayerSearches"

export function SearchCommand() {
    const { t } = useTranslations("search", search)
    const { locale } = useLocale()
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

    const recentProfilePaths = new Set(
        recentResults.map(player => `/profile/${player.membershipId}`)
    )
    const otherVisitedPages = visitedPages.filter(page => !recentProfilePaths.has(page.path))

    return (
        <CommandDialog
            title={t("title")}
            description={t("description")}
            open={open}
            onOpenChange={setOpen}
            shouldFilter={false}>
            <CommandInput
                placeholder={t("placeholder")}
                value={value}
                onValueChange={setValue}
                loading={isLoading}
            />
            <CommandList className="max-h-[min(32rem,60svh)]">
                {!isLoading && !!debouncedQuery && <CommandEmpty>{t("empty")}</CommandEmpty>}
                {!value && !!recentResults.length && (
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
                )}

                {!value && !!otherVisitedPages.length && (
                    <CommandGroup heading={t("recentlyVisited")}>
                        {otherVisitedPages.map(page => (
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
                                <span className="min-w-0 truncate font-medium">
                                    {RecentlyVisited.displayTitle(page)}
                                </span>
                                <span className="text-muted-foreground ml-auto shrink-0 text-xs tabular-nums">
                                    {formattedTimeSince(new Date(page.visitedAt), locale)}
                                </span>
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
            <div className="border-line-strong text-muted-foreground flex justify-end gap-5 border-t px-4 py-2.5 text-xs pointer-coarse:hidden">
                <KeyHint keys="↑ ↓" label={t("hintMove")} />
                <KeyHint keys="Enter" label={t("hintOpen")} />
                <KeyHint keys="Esc" label={t("hintClose")} />
            </div>
        </CommandDialog>
    )
}

const KeyHint = ({ keys, label }: { keys: string; label: string }) => (
    <span className="flex items-center gap-1.5">
        <kbd className="bg-accent text-foreground px-1.5 py-0.5 font-sans font-semibold">
            {keys}
        </kbd>
        {label}
    </span>
)
