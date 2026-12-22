import { useDexieGetQuery } from "~/lib/dexie/useDexieGetQuery"

export const useClassDefinition = (hash: string | number) =>
    useDexieGetQuery("characterClasses", Number(hash))
