import {
    createContext,
    useContext,
    useEffect,
    useReducer,
    useState,
    type Dispatch,
    type ReactNode,
    type SetStateAction
} from "react"
import {
    DEFAULT_DOT_ACTIVITY_FILTERS,
    parseDotActivityFilters,
    type DotActivityFilters
} from "~/lib/profile/DotActivityFilter"
import {
    FilterPresets,
    decodeFilters,
    type ActivityFilter
} from "~/lib/profile/filters/activityFilters"
import { DotActivityState, VIEWED_ACTIVITIES_KEY } from "~/lib/storage/dotActivityState"
import { safeGetItem, safeSetItem } from "~/lib/storage/safeStorage"

const FilterContext = createContext<
    | {
          filter: FilterData | null
          setFilter: Dispatch<FilterData | null>
          dotFilters: DotActivityFilters
          setDotFilters: Dispatch<SetStateAction<DotActivityFilters>>
          viewed: ReadonlySet<string>
          isMounted: boolean
      }
    | undefined
>(undefined)

export const useFilterContext = () => {
    const ctx = useContext(FilterContext)
    if (!ctx) throw new Error("No FilterContext found")
    return ctx
}

type FilterData = {
    filter: ActivityFilter
    displayName: string
    id: string
}

type EncodedFilterData = {
    encoded: string
    displayName: string
    id: string
}

/**
 * Saves the activity filter to local storage.
 *
 * @param _ - The previous activity filter.
 * @param filter - The new activity filter to save.
 * @returns The saved activity filter.
 */
const saveFilter = (_: FilterData | null, data: FilterData | null) => {
    safeSetItem(
        KEY_ACTIVITY_FILTER,
        JSON.stringify(
            data
                ? {
                      encoded: data.filter.encode(),
                      displayName: data.displayName,
                      id: data.id
                  }
                : null
        )
    )
    return data
}

/**
 * Provides the context for filtering activities.
 * @param children - The child components.
 * @returns The filtered activities context provider.
 */
export const FilterContextProvider = ({ children }: { children: ReactNode }) => {
    const [data, setFilterData] = useReducer(saveFilter, undefined, () => ({
        id: "Default",
        displayName: FilterPresets.Default.displayName,
        filter: FilterPresets.Default.getFilter()
    }))
    const [dotFilters, setDotFilters] = useState(DEFAULT_DOT_ACTIVITY_FILTERS)
    const [areDotFiltersHydrated, setAreDotFiltersHydrated] = useState(false)
    const [viewed, setViewed] = useState<ReadonlySet<string>>(() => new Set())
    const [isMounted, setIsMounted] = useState(false)

    useEffect(() => {
        setViewed(DotActivityState.readViewed())
        // A dot opened in another tab is marked there; pick it up here.
        const syncViewed = (event: StorageEvent) => {
            if (event.key === VIEWED_ACTIVITIES_KEY) setViewed(DotActivityState.readViewed())
        }
        window.addEventListener("storage", syncViewed)
        return () => window.removeEventListener("storage", syncViewed)
    }, [])

    useEffect(() => {
        setDotFilters(parseDotActivityFilters(safeGetItem(KEY_DOT_ACTIVITY_FILTER)))
        setAreDotFiltersHydrated(true)
        const allFilters = safeGetItem(KEY_ACTIVITY_FILTER)
        if (allFilters !== null) {
            try {
                const fromStore = JSON.parse(allFilters) as EncodedFilterData
                const cached = decodeFilters(fromStore.encoded)
                if (cached) {
                    setFilterData({
                        id: fromStore.id,
                        displayName: fromStore.displayName,
                        filter: cached
                    })
                } else {
                    setFilterData(null)
                }
            } catch (e) {
                console.error(e)
            }
        }
        setIsMounted(true)
    }, [])

    useEffect(() => {
        if (areDotFiltersHydrated) {
            safeSetItem(KEY_DOT_ACTIVITY_FILTER, JSON.stringify(dotFilters))
        }
    }, [areDotFiltersHydrated, dotFilters])

    return (
        <FilterContext.Provider
            value={{
                setFilter: setFilterData,
                dotFilters,
                setDotFilters,
                viewed,
                filter: data,
                isMounted
            }}>
            {children}
        </FilterContext.Provider>
    )
}

const KEY_ACTIVITY_FILTER = "profile_activity_filter_v2"
const KEY_DOT_ACTIVITY_FILTER = "profile_dot_activity_filter_v1"
