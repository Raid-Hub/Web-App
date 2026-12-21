"use client"

import { type QueryKey } from "@tanstack/react-query"
import { useRef, useState } from "react"
import { SinglePlayerSearchResult } from "~/components/SinglePlayerSearchResult"
import { usePlayerSearch } from "~/hooks/usePlayerSearch"
import { useClickOutside } from "~/hooks/util/useClickOutside"
import { type RaidHubLeaderboardData } from "~/services/raidhub/types"
import { Input } from "~/shad/input"
import { useLeaderboardPlayerSearch } from "./useLeaderboardPlayerSearch"

export const LeaderboardSearch = (args: {
    queryKeyWithoutPage: QueryKey
    mutationFn: (membershipId: string) => Promise<RaidHubLeaderboardData>
}) => {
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
            className="flex max-w-sm min-w-48 flex-1 items-center"
            onSubmit={e => e.preventDefault()}
            onClick={() => setIsShowingResults(true)}>
            <Input
                type="text"
                name="search"
                autoComplete="off"
                value={enteredText}
                onChange={e => setValue(e.target.value)}
                placeholder="Search the Leaderboard"
            />
            {isShowingResults && !!results.size && (
                <div className="absolute top-full right-0 left-0 z-10 mt-1">
                    <div className="border-line-strong bg-popover relative w-full max-w-full overflow-auto border p-2">
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(180px,100%),1fr))] max-md:grid-cols-[repeat(auto-fill,minmax(min(144px,100%),1fr))]">
                            {results.map((result, idx) => (
                                <SinglePlayerSearchResult
                                    key={idx}
                                    noLink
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
