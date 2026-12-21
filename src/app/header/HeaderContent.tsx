import dynamic from "next/dynamic"
import Link from "next/link"
import { Suspense } from "react"
import QuestionMark from "~/components/icons/QuestionMark"
import { HeaderLogo } from "./HeaderLogo"
import { AccountIcon } from "./account-button/AccountIcon"
import { AccountIconContent } from "./account-button/AccountIconContent"

// prevents the SearchBar from being server-side rendered,
// specifically to avoid hydration issues with the cmdk icons
const SearchBar = dynamic(() => import("./HeaderSearchButton"), {
    ssr: false
})

export function HeaderContent() {
    return (
        <div className="flex items-center justify-between gap-4 p-[0.3rem]">
            <Link href="/">
                <HeaderLogo />
            </Link>
            <div className="flex items-center justify-center gap-4 p-1">
                <SearchBar />
                <AccountIcon>
                    <Suspense fallback={<QuestionMark color="white" className="size-8" />}>
                        <AccountIconContent />
                    </Suspense>
                </AccountIcon>
            </div>
        </div>
    )
}
