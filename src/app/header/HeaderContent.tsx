import Link from "next/link"
import { AppearanceButton } from "./AppearanceButton"
import { HeaderLogo } from "./HeaderLogo"
import { HeaderSearchButtonNoSsr } from "./HeaderSearchButtonNoSsr"
import { AccountIcon } from "./account-button/AccountIcon"
import { AccountIconContent } from "./account-button/AccountIconContent"
import { HeaderNav } from "./nav/HeaderNav"

export function HeaderContent() {
    return (
        <div className="grid h-full grid-cols-[1fr_auto] grid-rows-[3rem_1fr] lg:grid-cols-[auto_1fr_auto] lg:grid-rows-1">
            <Link
                href="/"
                className="focus-visible:ring-ring flex items-center justify-self-start px-4 outline-none focus-visible:ring-2 focus-visible:ring-inset">
                <HeaderLogo />
            </Link>
            <HeaderNav />
            <div className="flex items-stretch max-lg:col-start-2 max-lg:row-start-1">
                <HeaderSearchButtonNoSsr />
                <AppearanceButton />
                <AccountIcon>
                    <AccountIconContent />
                </AccountIcon>
            </div>
        </div>
    )
}
