import type profileTags from "~/messages/en/profile-tags.json"
import { Tag } from "~/models/tag"

type TagKey = keyof typeof profileTags

/** Turns the English tag names a run is labelled with into the viewer's language. */
export class ActivityTagLabels {
    private static readonly KEYS: Record<Tag, TagKey> = {
        [Tag.CHECKPOINT]: "checkpoint",
        [Tag.SOLO]: "solo",
        [Tag.DUO]: "duo",
        [Tag.TRIO]: "trio",
        [Tag.CHALLENGE]: "challenge",
        [Tag.DAY_ONE]: "dayOne",
        [Tag.GAUNTLET_RACE]: "gauntletRace",
        [Tag.CONTEST]: "contest",
        [Tag.WEEK_ONE]: "weekOne",
        [Tag.MASTER]: "master",
        [Tag.PRESTIGE]: "prestige",
        [Tag.FLAWLESS]: "flawless",
        [Tag.ABILITIES_ONLY]: "abilitiesOnly",
        [Tag.FRESH]: "fresh",
        [Tag.GUIDEDGAMES]: "guidedGames",
        [Tag.ALL_FEATS]: "allFeats",
        [Tag.WISH_WALL]: "wishWall"
    }

    constructor(
        private readonly translate: (key: TagKey) => string,
        private readonly locale = "en"
    ) {}

    /** Checkpoint names come from the manifest, not the catalog, so a name that is not a Tag is returned as given. */
    label(tag: string): string {
        const key = ActivityTagLabels.KEYS[tag as Tag] as TagKey | undefined
        return key === undefined ? tag : this.translate(key)
    }

    labels(tags: readonly string[]): string {
        return new Intl.ListFormat(this.locale, { type: "conjunction", style: "short" }).format(
            tags.map(tag => this.label(tag))
        )
    }
}
