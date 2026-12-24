"use client"

import { Search } from "lucide-react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import home from "~/messages/en/home.json"
import { Button } from "~/shad/button"
import { useSearchContext } from "../search/search-provider"

export const HomeSearchButton = () => {
    const { t } = useTranslations("home", home)
    const [, setOpen] = useSearchContext()
    return (
        <Button
            type="button"
            variant="outline"
            className="text-subtle h-12 w-full max-w-xl justify-start px-4 text-base font-normal"
            onClick={e => {
                e.preventDefault()
                setOpen(true)
            }}>
            <Search className="size-5" />
            {t("searchButton")}
        </Button>
    )
}
