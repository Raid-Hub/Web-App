import { memo, useCallback, useRef, useState } from "react"
import { SinglePlayerSearchResult } from "~/components/SinglePlayerSearchResult"
import { usePlayerSearch } from "~/hooks/usePlayerSearch"
import { useClickOutside } from "~/hooks/util/useClickOutside"
import { type RaidHubPlayerInfo } from "~/services/raidhub/types"
import { Input } from "~/shad/input"

export const FinderPlayerSearch = memo(
    ({ onSelect }: { onSelect: (player: RaidHubPlayerInfo) => void }) => {
        const hideResults = useCallback(() => setIsShowingResults(false), [])

        const { value: enteredText, results, setValue, clearQuery } = usePlayerSearch()
        const [isShowingResults, setIsShowingResults] = useState(false)
        const searchContainerRef = useRef<HTMLDivElement>(null)

        useClickOutside(searchContainerRef, hideResults, {
            enabled: isShowingResults,
            lockout: 150
        })

        return (
            <div ref={searchContainerRef} className="relative w-full">
                <Input
                    type="text"
                    name="search"
                    autoComplete="off"
                    className="h-10 w-full"
                    placeholder="Search for a Friend..."
                    value={enteredText}
                    onClick={() => setIsShowingResults(true)}
                    onChange={e => {
                        setValue(e.target.value)
                        setIsShowingResults(true)
                    }}
                />
                {isShowingResults && (
                    <div className="bg-popover border-line-strong absolute top-full z-[1] mt-4 w-full border">
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(250px,100%),1fr))] gap-0 max-md:grid-cols-[repeat(auto-fill,minmax(min(200px,100%),1fr))]">
                            {results.map((player, idx) => (
                                <SinglePlayerSearchResult
                                    key={idx}
                                    player={player}
                                    size={1.2}
                                    noLink
                                    handleSelect={() => {
                                        clearQuery()
                                        onSelect(player)
                                        hideResults()
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        )
    }
)

FinderPlayerSearch.displayName = "FinderPlayerSearch"
