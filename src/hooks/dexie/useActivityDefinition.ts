import { useDexieGetQuery } from "~/lib/dexie/useDexieGetQuery"

export const useActivityDefinition = (hash: string | number) =>
    useDexieGetQuery("activities", Number(hash))
