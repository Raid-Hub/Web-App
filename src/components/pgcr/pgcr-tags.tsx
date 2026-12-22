"use client"

import { usePGCRTags } from "~/hooks/pgcr/usePGCRTags"
import { Badge } from "~/shad/badge"

export const PGCRTags = () => {
    const tags = usePGCRTags()

    return (
        !!tags.length && (
            <>
                {tags.map(({ tag, placement, key }) => (
                    <Badge key={key} variant="orange" className="tabular-nums">
                        {tag}
                        {placement != null && ` #${placement}`}
                    </Badge>
                ))}
            </>
        )
    )
}
