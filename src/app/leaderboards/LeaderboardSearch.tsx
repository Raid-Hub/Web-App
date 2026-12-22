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
            className="flex flex-1 items-center justify-center gap-4"
            onSubmit={e => e.preventDefault()}
            onClick={() => setIsShowingResults(true)}>
            <Input
                type="text"
                name="search"
                autoComplete="off"
                value={enteredText}
                onChange={e => setValue(e.target.value)}
                placeholder="Search the Leaderboard"
                className="bg-card h-10 w-full"
            />
            {isShowingResults && !!results.size && (
                <div className="absolute top-[115%] right-0 left-0 z-[1] backdrop-blur-[5px]">
                    <div className="border-line bg-card/90 relative w-full max-w-full overflow-auto border p-2 transition-transform duration-100 ease-in-out">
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
