"use client"

import {
    createContext,
    useContext,
    useEffect,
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
import { safeGetItem, safeSetItem } from "~/lib/storage/safeStorage"

const FilterContext = createContext<
    | {
          dotFilters: DotActivityFilters
          setDotFilters: Dispatch<SetStateAction<DotActivityFilters>>
      }
    | undefined
>(undefined)

export function useFilterContext() {
    const ctx = useContext(FilterContext)
    if (ctx === undefined) {
        throw new Error("useFilterContext must be used within a FilterContextProvider")
    }
    return ctx
}

export const FilterContextProvider = ({ children }: { children: ReactNode }) => {
    const [dotFilters, setDotFilters] = useState(DEFAULT_DOT_ACTIVITY_FILTERS)
    const [areDotFiltersHydrated, setAreDotFiltersHydrated] = useState(false)

    useEffect(() => {
        setDotFilters(parseDotActivityFilters(safeGetItem(KEY_DOT_ACTIVITY_FILTER)))
        setAreDotFiltersHydrated(true)
    }, [])

    useEffect(() => {
        if (areDotFiltersHydrated) {
            safeSetItem(KEY_DOT_ACTIVITY_FILTER, JSON.stringify(dotFilters))
        }
    }, [areDotFiltersHydrated, dotFilters])

    return (
        <FilterContext.Provider value={{ dotFilters, setDotFilters }}>
            {children}
        </FilterContext.Provider>
    )
}

const KEY_DOT_ACTIVITY_FILTER = "profile_dot_activity_filter_v1"
