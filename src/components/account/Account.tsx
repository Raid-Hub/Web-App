"use client"

import { type Collection } from "@discordjs/collection"
import { type Session } from "next-auth"
import { signIn, signOut } from "next-auth/react"
import Link from "next/link"
import { useMemo, useRef } from "react"
import { DiscordIconOld } from "~/components/icons/DiscordIcon"
import { SpeedrunIcon } from "~/components/icons/SpeedrunIcon"
import TwitchIcon from "~/components/icons/TwitchIcon"
import TwitterIcon from "~/components/icons/TwitterIcon"
import YoutubeIcon from "~/components/icons/YoutubeIcon"
import DestinyManifestManager from "~/components/providers/DestinyManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { PLATFORM_NAMES } from "~/lib/destiny/platformNames"
import { trpc } from "~/lib/trpc"
import account from "~/messages/en/account.json"
import { Button } from "~/shad/button"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "~/shad/table"
import Connection from "./Connection"
import { EmblemSelector } from "./EmblemSelector"
import IconUploadForm from "./IconUploadForm"
import { ProfileBorderSelector } from "./ProfileBorderSelector"
import SpeedrunAPIKeyModal from "./SpeedrunAPIKeyModal"
import { TagSelector } from "./TagSelector"

type AccountProps = {
    session: Session
    providers: Collection<
        string,
        {
            id: string
            name: string
            type: string
        }
    >
}

const Account = ({ session, providers }: AccountProps) => {
    const { t } = useTranslations("account", account)
    const { data: socialNames, refetch: refetchSocials } = trpc.user.getConnections.useQuery()
    const { mutate: unlinkAccountFromUser } = trpc.user.removeByAccount.useMutation({
        onSuccess() {
            void refetchSocials()
        }
    })
    const {
        mutate: updateSpeedrunLeaderboardConfirmation,
        isLoading: isUpdatingSpeedrunLeaderboardConfirmation
    } = trpc.user.updateSpeedrunLeaderboardConfirmation.useMutation({
        onSuccess() {
            void refetchSocials()
        }
    })
    const { mutate: deleteUserMutation } = trpc.user.delete.useMutation({
        onSuccess() {
            window.location.href = "/"
        },
        onError(error) {
            console.error(error)
            alert(t("deleteFailed"))
        }
    })
    const speedrunAPIKeyModalRef = useRef<HTMLDialogElement | null>(null)

    const { discordProvider, twitchProvider, twitterProvider, youtubeProvider } = useMemo(
        () => ({
            discordProvider: providers.get("discord"),
            twitchProvider: providers.get("twitch"),
            twitterProvider: providers.get("twitter"),
            youtubeProvider: providers.get("youtube")
        }),
        [providers]
    )

    return (
        <>
            <SpeedrunAPIKeyModal refetchSocials={refetchSocials} ref={speedrunAPIKeyModalRef} />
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
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => signIn("bungie", {}, "reauth=true")}>
                    {t("signInDifferent")}
                </Button>
                <Button variant="outline" size="sm" onClick={() => signOut({ callbackUrl: "/" })}>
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
                <h2 className="mb-3 text-lg font-semibold">{t("profileEmblem")}</h2>
                <DestinyManifestManager>
                    <div className="flex flex-col gap-6">
                        {session.user.profiles.map(profile => (
                            <div key={profile.destinyMembershipId} className="flex flex-col gap-2">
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
                            <TableHead className="text-right">{t("connectionsActions")}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {discordProvider && (
                            <Connection
                                unlink={() => unlinkAccountFromUser({ providerId: "discord" })}
                                link={() => signIn("discord", {}, { prompt: "consent" })}
                                serviceName={discordProvider.name}
                                username={socialNames?.socialNames.get("discord") ?? null}
                                Icon={DiscordIconOld}
                            />
                        )}
                        {twitterProvider && (
                            <Connection
                                unlink={() => unlinkAccountFromUser({ providerId: "twitter" })}
                                link={() => signIn("twitter", {}, { force_login: "true" })}
                                serviceName={twitterProvider.name}
                                username={socialNames?.socialNames.get("twitter") ?? null}
                                Icon={TwitterIcon}
                            />
                        )}
                        {twitchProvider && (
                            <Connection
                                unlink={() => unlinkAccountFromUser({ providerId: "twitch" })}
                                link={() => signIn("twitch", {}, { force_verify: "true" })}
                                serviceName={twitchProvider.name}
                                username={socialNames?.socialNames.get("twitch") ?? null}
                                Icon={TwitchIcon}
                            />
                        )}
                        {youtubeProvider && (
                            <Connection
                                unlink={() => unlinkAccountFromUser({ providerId: "youtube" })}
                                link={() => signIn("youtube", {}, { prompt: "select_account" })}
                                serviceName={youtubeProvider.name}
                                username={socialNames?.socialNames.get("youtube") ?? null}
                                Icon={YoutubeIcon}
                            />
                        )}
                        <Connection
                            unlink={() => unlinkAccountFromUser({ providerId: "speedrun" })}
                            link={() => speedrunAPIKeyModalRef.current?.showModal()}
                            serviceName="Speedrun.com"
                            username={socialNames?.socialNames.get("speedrun") ?? null}
                            Icon={props => <SpeedrunIcon {...props} />}
                        />
                    </TableBody>
                </Table>
                {socialNames?.socialNames.get("speedrun") && (
                    <Button
                        className="mt-3"
                        variant="outline"
                        size="sm"
                        disabled={isUpdatingSpeedrunLeaderboardConfirmation}
                        onClick={() =>
                            updateSpeedrunLeaderboardConfirmation({
                                confirmed: !socialNames.speedrunLeaderboardConfirmed
                            })
                        }>
                        {t(
                            socialNames.speedrunLeaderboardConfirmed
                                ? "hideSpeedrunLeaderboardIdentity"
                                : "showSpeedrunLeaderboardIdentity"
                        )}
                    </Button>
                )}
            </section>
        </>
    )
}

export default Account
