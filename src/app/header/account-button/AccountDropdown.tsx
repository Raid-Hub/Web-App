"use client"

import { m, type Variants } from "framer-motion"
import { signIn, signOut } from "next-auth/react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import { DropdownButton, DropdownLink } from "./DropdownItem"

const variants = {
    open: {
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
        }
    }
} satisfies Variants

export const AccountDropdown = (props: { isDropdownOpen: boolean }) => {
    const { t } = useTranslations()
    const { data: sessionData, status } = useSession()

    const animate: keyof typeof variants = props.isDropdownOpen ? "open" : "closed"

    const primaryProfile = sessionData?.user.profiles.find(
        p => p.destinyMembershipId === sessionData.primaryDestinyMembershipId
    )

    return (
        <m.div
            className="bg-panel border-line [&_a]:text-foreground fixed top-16 right-2 z-[101] w-[250px] origin-top border"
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
                                {primaryProfile?.destinyMembershipId ??
                                    t("accountMenu.noLinkedAccounts")}
                            </div>
                        </div>
                        <hr />
                        {primaryProfile && (
                            <DropdownLink
                                title={t("accountMenu.viewProfile")}
                                href={
                                    primaryProfile.vanity
                                        ? `/${primaryProfile.vanity}`
                                        : `/profile/${primaryProfile.destinyMembershipId}`
                                }
                            />
                        )}
                        <DropdownLink title={t("accountMenu.manageAccount")} href="/account" />
                        {sessionData.user.role === "ADMIN" && (
                            <DropdownLink title={t("accountMenu.adminPanel")} href="/admin" />
                        )}
                        <DropdownButton
                            title={t("accountMenu.logOut")}
                            onClick={() => signOut({ callbackUrl: "/" })}
                        />
                    </>
                ) : (
                    <DropdownButton
                        title={t("accountMenu.logIn")}
                        onClick={() => signIn("bungie")}
                    />
                )}
            </div>
        </m.div>
    )
}
