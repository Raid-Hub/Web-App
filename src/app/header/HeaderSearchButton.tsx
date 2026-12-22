"use client"

import { Search } from "lucide-react"
import { useLocale } from "~/components/providers/LocaleManager"
import { useSearchContext } from "~/components/search/search-provider"

export default function SearchBar() {
    const { device } = useLocale()
    const [, setOpen] = useSearchContext()
    const OSKey = device.isApple ? "⌘" : "ctrl"

    return (
        <div
            className="bg-background text-muted-foreground border-input flex h-8 cursor-pointer items-center gap-2 border px-2 py-1"
            onClick={() => setOpen(true)}>
            <Search className="size-4" />

            <div className="space-x-1 text-base font-light select-none max-md:hidden">
                <kbd className="bg-raise px-1">{OSKey}</kbd>
                <kbd className="bg-raise px-1">K</kbd>
            </div>
        </div>
    )
}
