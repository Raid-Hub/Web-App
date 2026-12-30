"use client"

import Image from "next/image"
import { useState } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { bungieIconUrl } from "~/lib/destiny"
import { resolveModifiers } from "~/lib/pgcr/modifiers"
import { HoverNote } from "./hover-note"

const ModifierIcon = ({ modifier }: { modifier: ReturnType<typeof resolveModifiers>[number] }) => {
    // Bungie deletes the icons of some retired modifiers
    const [iconMissing, setIconMissing] = useState(false)

    return (
        !iconMissing && (
            <HoverNote
                className="inline-flex"
                note={
                    <>
                        <strong className="block font-bold">{modifier.name}</strong>
                        {modifier.description}
                    </>
                }>
                <Image
                    src={bungieIconUrl(modifier.iconPath)}
                    alt={modifier.name}
                    width={60}
                    height={60}
                    className="size-6"
                    onError={() => setIconMissing(true)}
                    unoptimized
                />
            </HoverNote>
        )
    )
}

export const PGCRModifiers = () => {
    const { data } = usePGCRContext()
    const { modifiers: definitions } = useRaidHubManifest()
    const modifiers = resolveModifiers(data.modifierHashes, definitions)

    return (
        !!modifiers.length && (
            <span className="flex flex-wrap items-center gap-1">
                {modifiers.map(modifier => (
                    <ModifierIcon key={modifier.hash} modifier={modifier} />
                ))}
            </span>
        )
    )
}
