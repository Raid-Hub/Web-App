import { useLiveQuery } from "dexie-react-hooks"
import { useMemo } from "react"
import { useDefinitionsCache } from "~/components/providers/DestinyManifestManager"
import { useDexie } from "~/lib/dexie/dexie"
import { isIndexedDBAvailable } from "~/lib/dexie/isIndexedDBAvailable"

const EMBLEM_ITEM_TYPE = 14

/** Every emblem in the manifest, or null until it has loaded. */
export function useEmblemDefinitions() {
    const dexieDB = useDexie()
    const idbAvailable = isIndexedDBAvailable()
    const cache = useDefinitionsCache("items")

    const stored = useLiveQuery(
        () =>
            dexieDB.items
                .filter(item => item.itemType === EMBLEM_ITEM_TYPE)
                .toArray()
                .catch(() => []),
        [dexieDB]
    )

    return useMemo(
        () =>
            idbAvailable
                ? (stored ?? null)
                : Array.from(cache.filter(item => item.itemType === EMBLEM_ITEM_TYPE).values()),
        [idbAvailable, stored, cache]
    )
}
