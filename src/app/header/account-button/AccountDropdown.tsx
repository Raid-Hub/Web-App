"use client"

import { m, type Variants } from "framer-motion"
import { useSession } from "~/hooks/app/useSession"
import { AuthClient } from "~/lib/auth/AuthClient"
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
    const { data: sessionData, status } = useSession()

    const animate: keyof typeof variants = props.isDropdownOpen ? "open" : "closed"

    const primaryProfile = sessionData?.user.profiles.find(
        p => p.destinyMembershipId === sessionData.primaryDestinyMembershipId
    )

    return (
        <m.div
            className="bg-surface-medium/45 [&_a]:text-fg-primary fixed top-[4em] right-[0.5em] z-[101] w-[250px] origin-top rounded-[6px] shadow-[0px_8px_16px_0px_rgba(0,0,0,0.2)]"
            initial={"closed"}
            animate={animate}
            variants={variants}>
            <div className="border-line-dark/40 [&_hr]:border-line-dark/40 flex w-full flex-col items-start justify-center gap-1 overflow-hidden rounded-[inherit] border p-[0.85rem] [&_hr]:w-full [&_hr]:border-2">
                {status === "authenticated" ? (
                    <>
                        <div>
                            {sessionData.user.name && (
                                <div className="text-[1.2rem] font-semibold">
                                    {sessionData.user.name}
                                </div>
                            )}
                            <div className="text-fg-secondary text-[0.875rem]">
                                {primaryProfile?.destinyMembershipId ??
                                    "No linked Destiny Accounts"}
                            </div>
                        </div>
                        <hr />
                        {primaryProfile && (
                            <DropdownLink
                                title="View Profile"
                                href={
                                    primaryProfile.vanity
                                        ? `/${primaryProfile.vanity}`
                                        : `/profile/${primaryProfile.destinyMembershipId}`
                                }
                            />
                        )}
                        <DropdownLink title="Manage Account" href="/account" />
                        {sessionData.user.role === "ADMIN" && (
                            <DropdownLink title="Admin Panel" href="/admin" />
                        )}
                        <DropdownButton
                            title="Log Out"
                            onClick={() => void AuthClient.signOut({ callbackUrl: "/" })}
                        />
                    </>
                ) : (
                    <DropdownButton title="Log In" onClick={() => AuthClient.signIn()} />
                )}
            </div>
            <div className="absolute top-0 left-0 -z-1 size-full backdrop-blur-[4px]" />
        </m.div>
    )
}
