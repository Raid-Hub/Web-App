"use client"

import { Search } from "lucide-react"
import { Button } from "~/shad/button"
import { useSearchContext } from "../search/search-provider"

export const HomeSearchButton = () => {
    const [, setOpen] = useSearchContext()
    return (
        <Button
            type="button"
            variant="outline"
            className="text-subtle w-full justify-start font-normal sm:w-80"
            onClick={e => {
                e.preventDefault()
                setOpen(true)
            }}>
            <Search />
            Search for a Guardian
        </Button>
    )
}
