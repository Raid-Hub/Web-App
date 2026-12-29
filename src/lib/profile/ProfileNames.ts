import { z } from "zod"
import reservedVanitySlugs from "../../../routing/reserved-vanity-slugs.json"

export const MAX_DISPLAY_NAME_LENGTH = 50

export const zDisplayName = z.string().trim().min(1).max(MAX_DISPLAY_NAME_LENGTH)

/** Matches what the vanity rewrite in next.config.js serves: letters and digits, not a top-level route. */
export const zVanity = z
    .string()
    .regex(/^[a-zA-Z0-9]+$/, "Use only letters and numbers.")
    .transform(s => s.toLowerCase())
    .refine(s => !reservedVanitySlugs.includes(s), "That name is reserved.")
