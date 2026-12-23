"use client"

import type { DestinyInventoryItemDefinition } from "bungie-net-core/models"
import Image from "next/image"
import { useMemo, useState } from "react"
import { useEmblemDefinitions } from "~/hooks/dexie"
import { bungieBannerEmblemUrl, bungieIconUrl } from "~/lib/destiny"
import { UnlockedEmblems } from "~/lib/destiny/UnlockedEmblems"
import { trpc } from "~/lib/trpc"
import { cn } from "~/lib/tw"
import { useProfileCollectibles } from "~/services/bungie/hooks"
import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { Input } from "~/shad/input"

type Props = {
    destinyMembershipId: string
    destinyMembershipType: number
}

export function EmblemSelector({ destinyMembershipId, destinyMembershipType }: Props) {
    const [search, setSearch] = useState("")
    const utils = trpc.useUtils()

    const { data: chosenHash } = trpc.profile.getUnique.useQuery(
        { destinyMembershipId },
        { select: data => data?.preferredEmblemHash ?? null }
    )

    const collectibles = useProfileCollectibles({
        destinyMembershipId,
        membershipType: destinyMembershipType
    })
    const definitions = useEmblemDefinitions()

    const save = trpc.user.updateProfile.useMutation({
        onSuccess: () => utils.profile.getUnique.invalidate({ destinyMembershipId })
    })

    const unlocked = useMemo(() => {
        if (!collectibles.data || !definitions) return null
        const owned = UnlockedEmblems.collectibleHashes(collectibles.data)
        return definitions
            .filter(
                emblem =>
                    emblem.collectibleHash !== undefined &&
                    owned.has(emblem.collectibleHash) &&
                    emblem.displayProperties.hasIcon
            )
            .sort((a, b) => a.displayProperties.name.localeCompare(b.displayProperties.name))
    }, [collectibles.data, definitions])

    const visible = useMemo(() => {
        const needle = search.trim().toLowerCase()
        return needle
            ? (unlocked?.filter(e => e.displayProperties.name.toLowerCase().includes(needle)) ??
                  null)
            : unlocked
    }, [unlocked, search])

    const chosen = useMemo(
        () => unlocked?.find(emblem => emblem.hash === chosenHash) ?? null,
        [unlocked, chosenHash]
    )

    const choose = (preferredEmblemHash: number | null) =>
        save.mutate({ destinyMembershipId, data: { preferredEmblemHash } })

    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3">
                <EmblemPreview emblem={chosen} />
                <p className="text-muted-foreground min-w-32 flex-1 text-sm">
                    {chosen
                        ? chosen.displayProperties.name
                        : "Using the emblem your most recent character has equipped."}
                </p>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={chosenHash === null || save.isLoading}
                    onClick={() => choose(null)}>
                    Use equipped emblem
                </Button>
            </div>

            {collectibles.isError ? (
                <Alert variant="error">
                    Bungie did not return your collectibles. Your emblem collection may be private
                    in Bungie privacy settings.
                </Alert>
            ) : !visible ? (
                <p className="text-muted-foreground text-sm">Loading your emblems…</p>
            ) : !unlocked?.length ? (
                <p className="text-muted-foreground text-sm">
                    No unlocked emblems found for this profile.
                </p>
            ) : (
                <>
                    <Input
                        type="search"
                        aria-label="Search your emblems"
                        placeholder={`Search ${unlocked?.length ?? 0} unlocked emblems`}
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="max-w-sm"
                    />
                    <ul className="border-line grid max-h-80 grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))] gap-2 overflow-y-auto border p-2">
                        {visible.map(emblem => (
                            <li key={emblem.hash}>
                                <button
                                    type="button"
                                    title={emblem.displayProperties.name}
                                    aria-label={emblem.displayProperties.name}
                                    aria-pressed={emblem.hash === chosenHash}
                                    disabled={save.isLoading}
                                    onClick={() => choose(emblem.hash)}
                                    className={cn(
                                        "focus-visible:ring-ring block w-full cursor-pointer border outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60",
                                        emblem.hash === chosenHash
                                            ? "border-foreground ring-foreground ring-1"
                                            : "border-line hover:border-foreground/60"
                                    )}>
                                    <Image
                                        src={bungieIconUrl(emblem.displayProperties.icon)}
                                        alt=""
                                        width={56}
                                        height={56}
                                        unoptimized
                                        className="aspect-square w-full object-cover"
                                    />
                                </button>
                            </li>
                        ))}
                    </ul>
                    {!visible.length && (
                        <p className="text-muted-foreground text-sm">No emblems match.</p>
                    )}
                </>
            )}

            {save.isError && <Alert variant="error">{save.error.message}</Alert>}
        </div>
    )
}

function EmblemPreview({ emblem }: { emblem: DestinyInventoryItemDefinition | null }) {
    return (
        <div
            aria-hidden
            className="border-line bg-raise h-14 w-40 shrink-0 border bg-cover bg-center"
            style={
                emblem ? { backgroundImage: `url(${bungieBannerEmblemUrl(emblem)})` } : undefined
            }
        />
    )
}
