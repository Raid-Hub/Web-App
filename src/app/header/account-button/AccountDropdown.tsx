"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import { AuthClient } from "~/lib/auth/AuthClient"
import accountMenu from "~/messages/en/account-menu.json"
import { DropdownButton, DropdownLink } from "./DropdownItem"

export const AccountDropdown = (props: { isDropdownOpen: boolean }) => {
    const { t } = useTranslations("account-menu", accountMenu)
    const { data: sessionData, status } = useSession()

    const primaryProfile = sessionData?.user.profiles.find(
        p => p.destinyMembershipId === sessionData.primaryDestinyMembershipId
    )

    return (
        <div
            className={`bg-panel border-line [&_a]:text-foreground fixed top-16 right-2 z-[101] w-[250px] origin-top border transition-[opacity,scale] duration-200 ${
                props.isDropdownOpen
                    ? "scale-y-100 opacity-100"
                    : "pointer-events-none scale-y-0 opacity-0"
            }`}>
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
                            onClick={() => void AuthClient.signOut({ callbackUrl: "/" })}
                        />
                    </>
                ) : status === "unauthenticated" ? (
                    <DropdownButton title={t("logIn")} onClick={() => AuthClient.signIn()} />
                ) : null}
            </div>
        </div>
    )
}
