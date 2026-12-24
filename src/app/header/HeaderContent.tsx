import { Suspense } from "react"
import Link from "~/components/Link"
import QuestionMark from "~/components/icons/QuestionMark"
import { AppearanceButton } from "./AppearanceButton"
import { HeaderLogo } from "./HeaderLogo"
import { HeaderSearchButtonNoSsr } from "./HeaderSearchButtonNoSsr"
import { AccountIcon } from "./account-button/AccountIcon"
import { AccountIconContent } from "./account-button/AccountIconContent"

export function HeaderContent() {
    return (
        <div className="flex items-center justify-between gap-4 p-[0.3rem]">
            <Link href="/">
                <HeaderLogo />
            </Link>
            <div className="flex items-center justify-center gap-4 p-1">
                <HeaderSearchButtonNoSsr />
                <AppearanceButton />
                <AccountIcon>
                    <Suspense fallback={<QuestionMark color="white" className="size-8" />}>
                        <AccountIconContent />
                    </Suspense>
                </AccountIcon>
            </div>
        </div>
    )
}
