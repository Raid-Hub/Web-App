import { z } from "zod"

const zPreprocessEmptyStringAsUndefined = <T extends "boolean" | "number" | "string">(
    type: T
): z.ZodEffects<
    z.ZodOptional<ReturnType<(typeof z)[T]>>,
    z.output<ReturnType<(typeof z)[T]>> | undefined,
    unknown
> => {
    const effect = z.preprocess(
        input => (input === "" ? undefined : input),
        z.coerce[type]().optional()
    )
    // @ts-expect-error Not gonna bother perfecting the generic type here
    return effect
}

export type FormState = z.input<typeof FormSchema>
export const FormSchema = z.object({
    players: z
        .array(
            z.object({
                membershipId: z.string(),
                displayName: z.string().nullable(),
                bungieGlobalDisplayName: z.string().nullable(),
                bungieGlobalDisplayNameCode: z.string().nullable(),
                iconPath: z.string().nullable()
            })
        )
        .nullable(),
    activityId: zPreprocessEmptyStringAsUndefined("number"),
    versionId: zPreprocessEmptyStringAsUndefined("number"),
    completed: zPreprocessEmptyStringAsUndefined("boolean"),
    fresh: zPreprocessEmptyStringAsUndefined("boolean"),
    flawless: zPreprocessEmptyStringAsUndefined("boolean"),
    playerCount: zPreprocessEmptyStringAsUndefined("number"),
    minPlayerCount: zPreprocessEmptyStringAsUndefined("number"),
    maxPlayerCount: zPreprocessEmptyStringAsUndefined("number"),
    minDurationSeconds: zPreprocessEmptyStringAsUndefined("number"),
    maxDurationSeconds: zPreprocessEmptyStringAsUndefined("number"),
    season: zPreprocessEmptyStringAsUndefined("number"),
    minSeason: zPreprocessEmptyStringAsUndefined("number"),
    maxSeason: zPreprocessEmptyStringAsUndefined("number"),
    minDate: zPreprocessEmptyStringAsUndefined("string"),
    maxDate: zPreprocessEmptyStringAsUndefined("string")
})
