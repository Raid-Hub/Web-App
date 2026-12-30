"use client"

import { useState } from "react"
import Link from "~/components/Link"
import { type SVGComponent } from "~/components/SVG"
import { DiscordIconOld } from "~/components/icons/DiscordIcon"
import { SpeedrunIcon } from "~/components/icons/SpeedrunIcon"
import TwitchIcon from "~/components/icons/TwitchIcon"
import TwitterIcon from "~/components/icons/TwitterIcon"
import YoutubeIcon from "~/components/icons/YoutubeIcon"
import DestinyManifestManager from "~/components/providers/DestinyManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { AuthClient } from "~/lib/auth/AuthClient"
import { type Session } from "~/lib/auth/session"
import { PLATFORM_NAMES } from "~/lib/destiny/platformNames"
import { SOCIAL_PROVIDERS, type SocialProvider } from "~/lib/profile/SocialLinks"
import { trpc } from "~/lib/trpc"
import account from "~/messages/en/account.json"
import { Button } from "~/shad/button"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "~/shad/table"
import Connection from "./Connection"
import { EmblemSelector } from "./EmblemSelector"
import IconUploadForm from "./IconUploadForm"
import { ProfileBorderSelector } from "./ProfileBorderSelector"
import { TagSelector } from "./TagSelector"

const CONNECTIONS = {
    discord: { name: "Discord", Icon: DiscordIconOld },
    twitter: { name: "Twitter", Icon: TwitterIcon },
    twitch: { name: "Twitch", Icon: TwitchIcon },
    youtube: { name: "YouTube", Icon: YoutubeIcon },
    speedrun: { name: "Speedrun.com", Icon: props => <SpeedrunIcon {...props} /> }
} satisfies Record<SocialProvider, { name: string; Icon: SVGComponent }>

const Account = ({ session }: { session: Session }) => {
    const { t } = useTranslations("account", account)
    const { data: socialNames, refetch: refetchSocials } = trpc.user.getConnections.useQuery()
    const { mutate: deleteUserMutation } = trpc.user.delete.useMutation({
        onSuccess() {
            void AuthClient.signOut({ callbackUrl: "/" })
        },
        onError(error) {
            console.error(error)
            alert(t("deleteFailed"))
        }
    })
    const [hasOpenedEmblemPicker, setHasOpenedEmblemPicker] = useState(false)

    return (
        <>
            <section className="mb-8 flex flex-wrap gap-2">
                {session.user.profiles.map(profile => (
                    <Button key={profile.destinyMembershipId} variant="outline" size="sm" asChild>
                        <Link href={`/profile/${profile.destinyMembershipId}`}>
                            {t("viewProfile", {
                                platform: PLATFORM_NAMES[profile.destinyMembershipType]
                            })}
                        </Link>
                    </Button>
                ))}
                <Button variant="outline" size="sm" onClick={() => AuthClient.signIn()}>
                    {t("signInDifferent")}
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void AuthClient.signOut({ callbackUrl: "/" })}>
                    {t("logOut")}
                </Button>
                <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                        if (window.confirm(t("deleteConfirm"))) {
                            deleteUserMutation()
                        }
                    }}>
                    {t("deleteAccount")}
                </Button>
            </section>
            <section className="mb-8">
                <h2 className="mb-3 text-lg font-semibold">{t("manageAccount")}</h2>
                <IconUploadForm />
            </section>
            <section className="mb-8">
                <details
                    onToggle={event => {
                        if (event.currentTarget.open) setHasOpenedEmblemPicker(true)
                    }}>
                    <summary className="mb-3 cursor-pointer text-lg font-semibold">
                        <h2 className="inline">{t("profileEmblem")}</h2>
                    </summary>
                    {hasOpenedEmblemPicker && (
                        <DestinyManifestManager>
                            <div className="flex flex-col gap-6">
                                {session.user.profiles.map(profile => (
                                    <div
                                        key={profile.destinyMembershipId}
                                        className="flex flex-col gap-2">
                                        {session.user.profiles.length > 1 && (
                                            <h3 className="text-muted-foreground text-sm font-semibold">
                                                {PLATFORM_NAMES[profile.destinyMembershipType]}
                                            </h3>
                                        )}
                                        <EmblemSelector
                                            destinyMembershipId={profile.destinyMembershipId}
                                            destinyMembershipType={profile.destinyMembershipType}
                                        />
                                    </div>
                                ))}
                            </div>
                        </DestinyManifestManager>
                    )}
                </details>
            </section>
            <section className="mb-8">
                <h2 className="mb-3 text-lg font-semibold">{t("profileBorder")}</h2>
                <div className="flex flex-col gap-6">
                    {session.user.profiles.map(profile => (
                        <div key={profile.destinyMembershipId} className="flex flex-col gap-2">
                            {session.user.profiles.length > 1 && (
                                <h3 className="text-muted-foreground text-sm font-semibold">
                                    {PLATFORM_NAMES[profile.destinyMembershipType]}
                                </h3>
                            )}
                            <ProfileBorderSelector
                                destinyMembershipId={profile.destinyMembershipId}
                            />
                        </div>
                    ))}
                </div>
            </section>
            <section className="mb-8">
                <h2 className="mb-3 text-lg font-semibold">{t("tags")}</h2>
                <div className="flex flex-col gap-6">
                    {session.user.profiles.map(profile => (
                        <div key={profile.destinyMembershipId} className="flex flex-col gap-2">
                            {session.user.profiles.length > 1 && (
                                <h3 className="text-muted-foreground text-sm font-semibold">
                                    {PLATFORM_NAMES[profile.destinyMembershipType]}
                                </h3>
                            )}
                            <TagSelector destinyMembershipId={profile.destinyMembershipId} />
                        </div>
                    ))}
                </div>
            </section>
            <section>
                <h2 className="mb-3 text-lg font-semibold">{t("manageConnections")}</h2>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t("connectionsService")}</TableHead>
                            <TableHead>{t("connectionsAccount")}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {SOCIAL_PROVIDERS.map(provider => (
                            <Connection
                                key={provider}
                                provider={provider}
                                serviceName={CONNECTIONS[provider].name}
                                username={socialNames?.get(provider) ?? null}
                                onChange={() => void refetchSocials()}
                                Icon={CONNECTIONS[provider].Icon}
                            />
                        ))}
                    </TableBody>
                </Table>
            </section>
        </>
    )
}

export default Account
