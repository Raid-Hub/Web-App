"use client"

import { Search } from "lucide-react"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSearchContext } from "~/components/search/search-provider"
import search from "~/messages/en/search.json"

export default function SearchBar() {
    const { t } = useTranslations("search", search)
    const { device } = useLocale()
    const [, setOpen] = useSearchContext()

    return (
        <button
            type="button"
            aria-label={t("title")}
            className="text-muted-foreground hover:text-foreground lg:border-line focus-visible:ring-ring flex cursor-pointer items-center gap-3 text-sm transition-colors outline-none hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-inset max-lg:w-12 max-lg:justify-center lg:border-x lg:px-4 xl:w-80"
            onClick={() => setOpen(true)}>
            <Search className="size-5 shrink-0" />
            <span className="truncate max-xl:hidden">{t("title")}</span>
            <kbd className="bg-accent text-foreground ml-auto rounded-sm px-1.5 py-0.5 text-xs font-medium max-lg:hidden">
                {device.isApple ? "⌘" : "Ctrl"} K
            </kbd>
        </button>
    )
}
