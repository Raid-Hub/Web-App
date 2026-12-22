"use client"

import { usePGCRTags } from "~/hooks/pgcr/usePGCRTags"

export const PGCRTags = () => {
    const tags = usePGCRTags()

    return (
        !!tags.length && (
            <>
                {tags.map(({ tag, placement, key }) => (
                    <span key={key} className="text-raidhub font-semibold">
                        {tag}
                        {placement != null && (
                            <span className="text-foreground tabular-nums">{` #${placement}`}</span>
                        )}
                    </span>
                ))}
            </>
        )
    )
}
