import { useDexieGetQuery } from "~/lib/dexie/useDexieGetQuery"

export const useActivityModeDefinition = (hash: string | number) =>
    useDexieGetQuery("activityModes", Number(hash))
