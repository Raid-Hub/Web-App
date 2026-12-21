"use client"

import Image from "next/image"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { bungieIconUrl } from "~/util/destiny"

export const PGCRFeats = () => {
    const { selectedFeats } = usePGCRContext()

    return (
        !!selectedFeats.length && (
            <span className="flex gap-1">
                {selectedFeats.map(feat => (
                    <span
                        key={feat.hash}
                        title={`${feat.name} — ${feat.shortDescription}`}
                        className="inline-flex">
                        <Image
                            src={bungieIconUrl(feat.iconPath)}
                            alt={feat.name}
                            width={60}
                            height={60}
                            className="size-6"
                            unoptimized
                        />
                    </span>
                ))}
            </span>
        )
    )
}
