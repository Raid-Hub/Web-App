"use client"

import { memo, useCallback, useRef, useState } from "react"
import { SinglePlayerSearchResult } from "~/components/SinglePlayerSearchResult"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { usePlayerSearch } from "~/hooks/usePlayerSearch"
import { useClickOutside } from "~/hooks/util/useClickOutside"
import profileFinder from "~/messages/en/profile-finder.json"
import { type RaidHubPlayerInfo } from "~/services/raidhub/types"
import { Input } from "~/shad/input"

export const FinderPlayerSearch = memo(
    ({ onSelect }: { onSelect: (player: RaidHubPlayerInfo) => void }) => {
        const { t } = useTranslations("profile-finder", profileFinder)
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
                    placeholder={t("form.searchPlaceholder")}
                    value={enteredText}
                    onClick={() => setIsShowingResults(true)}
                    onChange={e => {
                        setValue(e.target.value)
                        setIsShowingResults(true)
                    }}
                />
                {isShowingResults && (
                    <div className="bg-panel border-line absolute top-full z-[1] mt-2 w-full rounded-md border">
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
