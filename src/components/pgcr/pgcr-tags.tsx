"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { usePGCRTags } from "~/hooks/pgcr/usePGCRTags"
import { PGCR_TAG_MESSAGE_KEYS } from "~/lib/pgcr/tags"
import header from "~/messages/en/pgcr-header.json"
import { Badge } from "~/shad/badge"

export const PGCRTags = () => {
    const tags = usePGCRTags()
    const { t } = useTranslations("pgcr-header", header)

    return (
        !!tags.length && (
            <>
                {tags.map(({ tag, placement, key }) => {
                    const messageKey =
                        PGCR_TAG_MESSAGE_KEYS[tag as keyof typeof PGCR_TAG_MESSAGE_KEYS]
                    return (
                        <Badge key={key} variant="orange" className="tabular-nums">
                            {messageKey ? t(messageKey) : tag}
                            {placement != null && ` #${placement}`}
                        </Badge>
                    )
                })}
            </>
        )
    )
}
