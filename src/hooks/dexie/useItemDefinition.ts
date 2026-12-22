import { useDexieGetQuery } from "~/lib/dexie/useDexieGetQuery"

export const useItemDefinition = (hash: number) => useDexieGetQuery("items", hash)
