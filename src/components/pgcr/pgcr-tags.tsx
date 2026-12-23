"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { usePGCRTags } from "~/hooks/pgcr/usePGCRTags"
import header from "~/messages/en/pgcr-header.json"
import { Tag } from "~/models/tag"
import { Badge } from "~/shad/badge"

const TAG_MESSAGE_KEYS: Partial<Record<Tag, keyof typeof header>> = {
    [Tag.SOLO]: "tag.solo",
    [Tag.DUO]: "tag.duo",
    [Tag.TRIO]: "tag.trio",
    [Tag.FLAWLESS]: "tag.flawless",
    [Tag.ALL_FEATS]: "tag.allFeats",
    [Tag.CHALLENGE]: "tag.challenge",
    [Tag.DAY_ONE]: "tag.dayOne",
    [Tag.GAUNTLET_RACE]: "tag.gauntletRace",
    [Tag.CONTEST]: "tag.contest"
}

export const PGCRTags = () => {
    const tags = usePGCRTags()
    const { t } = useTranslations("pgcr-header", header)

    return (
        !!tags.length && (
            <>
                {tags.map(({ tag, placement, key }) => {
                    const messageKey = TAG_MESSAGE_KEYS[tag as Tag]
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
