"use client"

import { m, type Variants } from "framer-motion"
import { signIn, signOut } from "next-auth/react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import accountMenu from "~/messages/en/account-menu.json"
import { DropdownButton, DropdownLink } from "./DropdownItem"

const variants = {
    open: {
        visibility: "visible",
        scaleY: 1,
        opacity: 1,
        transition: {
            when: "beforeChildren",
            staggerChildren: 0.1
        }
    },
    closed: {
        scaleY: 0,
        opacity: 0,
        transition: {
            when: "afterChildren"
        },
        transitionEnd: { visibility: "hidden" }
    }
} satisfies Variants

export const AccountDropdown = (props: { isDropdownOpen: boolean }) => {
    const { t } = useTranslations("account-menu", accountMenu)
    const { data: sessionData, status } = useSession()

    const animate: keyof typeof variants = props.isDropdownOpen ? "open" : "closed"

    const primaryProfile = sessionData?.user.profiles.find(
        p => p.destinyMembershipId === sessionData.primaryDestinyMembershipId
    )

    return (
        <m.div
            className="bg-panel border-line [&_a]:text-foreground absolute top-full right-0 z-[101] w-[250px] origin-top rounded-b-lg border"
            initial={"closed"}
            animate={animate}
            variants={variants}>
            <div className="[&_hr]:border-line flex w-full flex-col items-start justify-center gap-1 overflow-hidden p-3 [&_hr]:w-full">
                {status === "authenticated" ? (
                    <>
                        <div>
                            {sessionData.user.name && (
                                <div className="text-lg font-semibold">{sessionData.user.name}</div>
                            )}
                            <div className="text-muted-foreground text-sm">
                                {primaryProfile?.destinyMembershipId ?? t("noLinkedAccounts")}
                            </div>
                        </div>
                        <hr />
                        {primaryProfile && (
                            <DropdownLink
                                title={t("viewProfile")}
                                href={
                                    primaryProfile.vanity
                                        ? `/${primaryProfile.vanity}`
                                        : `/profile/${primaryProfile.destinyMembershipId}`
                                }
                            />
                        )}
                        <DropdownLink title={t("manageAccount")} href="/account" />
                        {sessionData.user.role === "ADMIN" && (
                            <DropdownLink title={t("adminPanel")} href="/admin" />
                        )}
                        <DropdownButton
                            title={t("logOut")}
                            onClick={() => signOut({ callbackUrl: "/" })}
                        />
                    </>
                ) : status === "unauthenticated" ? (
                    <DropdownButton title={t("logIn")} onClick={() => signIn("bungie")} />
                ) : null}
            </div>
        </m.div>
    )
}
