import { useLiveQuery } from "dexie-react-hooks"
import { useMemo } from "react"
import { useDefinitionsCache } from "~/components/providers/DestinyManifestManager"
import { useDexie } from "~/lib/dexie/dexie"
import { isIndexedDBAvailable } from "~/lib/dexie/isIndexedDBAvailable"

const EMBLEM_ITEM_TYPE = 14

/** Every emblem in the manifest, or null until the manifest has loaded. */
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

    return useMemo(() => {
        const emblems = idbAvailable
            ? stored
            : Array.from(cache.filter(item => item.itemType === EMBLEM_ITEM_TYPE).values())
        // An empty table means the manifest has not been stored yet, not that no emblems exist.
        return emblems?.length ? emblems : null
    }, [idbAvailable, stored, cache])
}
