import { memo, useCallback, useRef, useState } from "react"
import { SinglePlayerSearchResult } from "~/components/SinglePlayerSearchResult"
import { SearchInput } from "~/components/form/SearchInput"
import { usePlayerSearch } from "~/hooks/usePlayerSearch"
import { useClickOutside } from "~/hooks/util/useClickOutside"
import { type RaidHubPlayerInfo } from "~/services/raidhub/types"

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
                <SearchInput
                    size={5}
                    paddingLeft={1.5}
                    insetRight={6}
                    placeholder="Search for a Friend..."
                    value={enteredText}
                    onClick={() => setIsShowingResults(true)}
                    onChange={e => {
                        setValue(e.target.value)
                        setIsShowingResults(true)
                    }}
                />
                {isShowingResults && (
                    <div className="bg-surface-dark/80 absolute top-full z-[1] mt-4 w-full rounded-lg backdrop-blur-[10px]">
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
