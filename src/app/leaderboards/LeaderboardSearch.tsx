"use client"

import { type QueryKey } from "@tanstack/react-query"
import { useRef, useState } from "react"
import { SinglePlayerSearchResult } from "~/components/SinglePlayerSearchResult"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { FULL_CLEARS_RESULT_LIMIT } from "~/components/search/PlayerSearchFullClears"
import { usePlayerSearch } from "~/hooks/usePlayerSearch"
import { useClickOutside } from "~/hooks/util/useClickOutside"
import leaderboards from "~/messages/en/leaderboards.json"
import { type RaidHubLeaderboardData } from "~/services/raidhub/types"
import { Input } from "~/shad/input"
import { useLeaderboardPlayerSearch } from "./useLeaderboardPlayerSearch"

export const LeaderboardSearch = (args: {
    queryKeyWithoutPage: QueryKey
    mutationFn: (membershipId: string) => Promise<RaidHubLeaderboardData>
}) => {
    const { t } = useTranslations("leaderboards", leaderboards)
    const [isShowingResults, setIsShowingResults] = useState(false)
    const ref = useRef<HTMLFormElement>(null)
    const { value: enteredText, results, setValue, clearQuery } = usePlayerSearch()

    const { mutate: search, reset } = useLeaderboardPlayerSearch(args)

    useClickOutside(ref, () => setIsShowingResults(false), {
        lockout: 100,
        enabled: isShowingResults
    })

    return (
        <form
            ref={ref}
            className="relative w-64"
            onSubmit={e => e.preventDefault()}
            onClick={() => setIsShowingResults(true)}>
            <Input
                type="text"
                name="search"
                autoComplete="off"
                value={enteredText}
                onChange={e => setValue(e.target.value)}
                placeholder={t("search.placeholder")}
            />
            {isShowingResults && !!results.size && (
                <div className="absolute top-full left-0 z-10 mt-1 w-96 max-w-[calc(100vw-2rem)]">
                    <div className="border-line-strong bg-popover relative w-full max-w-full overflow-auto border p-2">
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(180px,100%),1fr))] max-md:grid-cols-[repeat(auto-fill,minmax(min(144px,100%),1fr))]">
                            {[...results.values()].map((result, index) => (
                                <SinglePlayerSearchResult
                                    key={result.membershipId}
                                    noLink
                                    showFullClears={index < FULL_CLEARS_RESULT_LIMIT}
                                    handleSelect={() => {
                                        reset()
                                        search(result.membershipId)
                                        clearQuery()
                                    }}
                                    player={result}
                                    size={1.5}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </form>
    )
}
