"use client"

import Image from "next/image"
import { useState } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { bungieIconUrl } from "~/lib/destiny"
import { resolveModifiers } from "~/lib/pgcr/modifiers"
import { type RaidHubModifierDefinition } from "~/services/raidhub/types"
import { Badge } from "~/shad/badge"
import { HoverNote } from "./hover-note"

const ModifierMark = ({ modifier }: { modifier: RaidHubModifierDefinition }) => {
    // Bungie deletes the icons of some retired modifiers
    const [iconMissing, setIconMissing] = useState(!modifier.iconPath)

    return (
        <HoverNote className="inline-flex" note={`${modifier.name} — ${modifier.description}`}>
            {iconMissing ? (
                <Badge variant="grey">{modifier.name}</Badge>
            ) : (
                <Image
                    src={bungieIconUrl(modifier.iconPath!)}
                    alt={modifier.name}
                    width={60}
                    height={60}
                    className="size-6"
                    onError={() => setIconMissing(true)}
                    unoptimized
                />
            )}
        </HoverNote>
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
                    <ModifierMark key={modifier.hash} modifier={modifier} />
                ))}
            </span>
        )
    )
}
