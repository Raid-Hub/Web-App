"use client"

import { Search } from "lucide-react"
import { useRef, useState, type FormEvent } from "react"
import { SinglePlayerSearchResult } from "~/components/SinglePlayerSearchResult"
import { usePlayerSearch } from "~/hooks/usePlayerSearch"
import { useClickOutside } from "~/hooks/util/useClickOutside"
import { Button } from "~/shad/button"
import { Input } from "~/shad/input"

const membershipIdPattern = /^\d{1,19}$/

/** Picks one player by name or membership id. */
export function AdminPlayerSearch({
    label,
    placeholder,
    submitLabel,
    busy,
    onSelect
}: {
    label: string
    placeholder: string
    submitLabel: string
    busy: boolean
    onSelect: (membershipId: string) => void
}) {
    const { value: searchInput, setValue, results, clearQuery } = usePlayerSearch()
    const [isShowingResults, setIsShowingResults] = useState(false)
    const searchRef = useRef<HTMLFormElement>(null)

    useClickOutside(searchRef, () => setIsShowingResults(false), {
        lockout: 100,
        enabled: isShowingResults
    })

    const lookUp = (membershipId: string) => {
        onSelect(membershipId)
        setIsShowingResults(false)
        clearQuery()
    }

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault()
        const trimmed = searchInput.trim()
        if (membershipIdPattern.test(trimmed)) {
            lookUp(trimmed)
            return
        }
        const first = results.first()
        if (first) lookUp(first.membershipId)
    }

    return (
        <form ref={searchRef} onSubmit={handleSubmit} className="relative mb-6 max-w-xl">
            <div className="flex gap-2">
                <Input
                    autoComplete="off"
                    aria-label={label}
                    placeholder={placeholder}
                    value={searchInput}
                    onFocus={() => setIsShowingResults(true)}
                    onChange={e => {
                        setValue(e.target.value)
                        setIsShowingResults(true)
                    }}
                />
                <Button type="submit" disabled={busy}>
                    <Search className="size-4" />
                    {submitLabel}
                </Button>
            </div>
            {isShowingResults && results.size > 0 && (
                <div className="border-line-strong bg-popover absolute top-full z-10 mt-1 max-h-96 w-full overflow-auto border p-2">
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(180px,100%),1fr))]">
                        {results.map(player => (
                            <SinglePlayerSearchResult
                                key={player.membershipId}
                                player={player}
                                size={1.2}
                                noLink
                                handleSelect={() => lookUp(player.membershipId)}
                            />
                        ))}
                    </div>
                </div>
            )}
        </form>
    )
}
