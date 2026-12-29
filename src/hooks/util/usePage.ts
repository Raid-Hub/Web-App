"use client"

import { useSearchParams } from "next/navigation"
import { useMemo } from "react"

export const parsePage = (pageString: string | null) => {
    const page = Number(pageString)
    return Number.isInteger(page) && page > 0 ? page : 1
}

/**
 * Custom hook that retrieves the current page number from the URL search parameters.
 *
 * @returns The current page number. Defaults to 1 if the page number is not found or is invalid.
 */
export const usePage = () => {
    const searchParams = useSearchParams()
    const pageString = searchParams.get("page")
    return useMemo(() => {
        return parsePage(pageString)
    }, [pageString])
}
