"use client"

import { getMembershipDataById } from "bungie-net-core/endpoints/User"
import { Search } from "lucide-react"
import {
    forwardRef,
    useRef,
    useState,
    type ClipboardEvent,
    type ComponentPropsWithoutRef,
    type KeyboardEvent
} from "react"
import { SinglePlayerSearchResult } from "~/components/SinglePlayerSearchResult"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useBungieClient } from "~/components/providers/session/BungieClientProvider"
import { usePlayerSearch } from "~/hooks/usePlayerSearch"
import { useClickOutside } from "~/hooks/util/useClickOutside"
import { PlayerReferences, type PlayerReference } from "~/lib/admin/PlayerReference"
import { getBungieDisplayName } from "~/lib/destiny"
import { trpc } from "~/lib/trpc"
import adminPlayers from "~/messages/en/admin-players.json"
import { type BungiePlatformError } from "~/models/BungieAPIError"
import { Button } from "~/shad/button"
import { Input } from "~/shad/input"

const UNKNOWN_ACCOUNT = 217

type PlayerPickerProps = Omit<ComponentPropsWithoutRef<typeof Input>, "onChange" | "value"> & {
    /** Called with a Destiny membership id, or with "" once the text no longer names that player. */
    onPick: (destinyMembershipId: string) => void
    disabled?: boolean
}

/**
 * Picks one player by name search, or from a pasted membership id or RaidHub profile URL.
 * Renders no form of its own, so it can sit inside one.
 */
export const PlayerPicker = forwardRef<HTMLInputElement, PlayerPickerProps>(function PlayerPicker(
    { onPick, disabled, onBlur, ...inputProps },
    ref
) {
    const { t } = useTranslations("admin-players", adminPlayers)
    const { setValue: setSearch, results } = usePlayerSearch()
    const [value, setText] = useState("")
    const bungieClient = useBungieClient()
    const trpcUtils = trpc.useUtils()
    const [isShowingResults, setIsShowingResults] = useState(false)
    const [problem, setProblem] = useState<string | null>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    // The text last acted on, so a slow lookup cannot overwrite a newer choice.
    const committed = useRef<string | null>(null)

    useClickOutside(containerRef, () => setIsShowingResults(false), {
        lockout: 100,
        enabled: isShowingResults
    })

    // An id or a URL is resolved directly; only names go to the search.
    const show = (text: string) => {
        setText(text)
        setSearch(PlayerReferences.parse(text).kind === "name" ? text : "")
    }

    const edit = (text: string) => {
        show(text)
        setProblem(null)
        setIsShowingResults(true)
        if (committed.current !== null) {
            committed.current = null
            onPick("")
        }
    }

    const pick = (membershipId: string, text: string) => {
        committed.current = text
        show(text)
        setIsShowingResults(false)
        onPick(membershipId)
    }

    const destinyIdFor = async (reference: Exclude<PlayerReference, { kind: "name" }>) => {
        switch (reference.kind) {
            case "destiny":
                return reference.membershipId
            case "vanity": {
                const profile = await trpcUtils.profile.getUnique.fetch({
                    vanity: reference.vanity
                })
                return profile?.destinyMembershipId
            }
            case "bungie": {
                const { Response } = await getMembershipDataById(bungieClient, {
                    membershipId: reference.membershipId,
                    membershipType: 254
                })
                return Response.primaryMembershipId ?? Response.destinyMemberships[0]?.membershipId
            }
        }
    }

    const commit = async (text: string) => {
        const reference = PlayerReferences.parse(text)
        if (reference.kind === "name" || committed.current === text) return
        committed.current = text
        setIsShowingResults(false)
        setProblem(null)
        try {
            const membershipId = await destinyIdFor(reference)
            if (committed.current !== text) return
            if (membershipId) onPick(membershipId)
            else setProblem(t("lookupNotFound"))
        } catch (error) {
            if (committed.current !== text) return
            // Bungie answers an id it does not know with an error rather than an empty result.
            if ((error as Partial<BungiePlatformError>).ErrorCode === UNKNOWN_ACCOUNT) {
                setProblem(t("lookupNotFound"))
                return
            }
            committed.current = null
            setProblem(
                t("lookupFailed", {
                    message: error instanceof Error ? error.message : t("unknownError")
                })
            )
        }
    }

    const submit = () => {
        if (PlayerReferences.parse(value).kind !== "name") {
            void commit(value)
            return
        }
        const first = results.first()
        if (first) pick(first.membershipId, getBungieDisplayName(first))
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== "Enter") return
        event.preventDefault()
        submit()
    }

    const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
        const text = event.clipboardData.getData("text").trim()
        if (PlayerReferences.parse(text).kind === "name") return
        event.preventDefault()
        edit(text)
        void commit(text)
    }

    return (
        <div ref={containerRef} className="relative">
            <div className="flex gap-2">
                <Input
                    {...inputProps}
                    ref={ref}
                    autoComplete="off"
                    placeholder={t("searchPlaceholder")}
                    value={value}
                    onFocus={() => setIsShowingResults(true)}
                    onChange={event => edit(event.target.value)}
                    onKeyDown={handleKeyDown}
                    onPaste={handlePaste}
                    onBlur={event => {
                        void commit(value)
                        onBlur?.(event)
                    }}
                />
                <Button type="button" disabled={disabled} onClick={submit}>
                    <Search className="size-4" />
                    {t("search")}
                </Button>
            </div>
            {isShowingResults && results.size > 0 && (
                <div className="border-line-strong bg-popover absolute top-full z-10 mt-1 max-h-96 w-full overflow-auto rounded-md border p-2">
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(180px,100%),1fr))]">
                        {results.map(player => (
                            <SinglePlayerSearchResult
                                key={player.membershipId}
                                player={player}
                                size={1.2}
                                noLink
                                handleSelect={() =>
                                    pick(player.membershipId, getBungieDisplayName(player))
                                }
                            />
                        ))}
                    </div>
                </div>
            )}
            {problem && (
                <p role="alert" className="text-status-error mt-2 text-sm">
                    {problem}
                </p>
            )}
        </div>
    )
})
