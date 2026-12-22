"use client"

import Link from "next/link"
import { useRef } from "react"
import { type SVGComponent } from "~/components/SVG"
import { DiscordIconOld } from "~/components/icons/DiscordIcon"
import { SpeedrunIcon } from "~/components/icons/SpeedrunIcon"
import TwitchIcon from "~/components/icons/TwitchIcon"
import TwitterIcon from "~/components/icons/TwitterIcon"
import YoutubeIcon from "~/components/icons/YoutubeIcon"
import { AuthClient } from "~/lib/auth/AuthClient"
import { type Session } from "~/lib/auth/session"
import { trpc } from "~/lib/trpc"
import { AccountButton } from "./AccountButton"
import Connection from "./Connection"
import IconUploadForm from "./IconUploadForm"
import SpeedrunAPIKeyModal from "./SpeedrunAPIKeyModal"

type AccountProps = {
    session: Session
}

const linkedProviders: {
    id: "discord" | "twitter" | "twitch" | "youtube"
    name: string
    Icon: SVGComponent
}[] = [
    { id: "discord", name: "Discord", Icon: DiscordIconOld },
    { id: "twitter", name: "Twitter", Icon: TwitterIcon },
    { id: "twitch", name: "Twitch", Icon: TwitchIcon },
    { id: "youtube", name: "YouTube", Icon: YoutubeIcon }
]

const bungieMembershipTypeMap = {
    "-1": "???",
    0: "???",
    1: "Xbox",
    2: "PSN",
    3: "Steam",
    4: "Blizzard",
    5: "Stadia",
    6: "Epic",
    10: "Demon",
    254: "Bungie.net"
}

const Account = ({ session }: AccountProps) => {
    const { data: socialNames, refetch: refetchSocials } = trpc.user.getConnections.useQuery()
    const { mutate: unlinkAccountFromUser } = trpc.user.removeByAccount.useMutation({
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
            alert("An error occurred while deleting your account")
        }
    })
    const speedrunAPIKeyModalRef = useRef<HTMLDialogElement | null>(null)

    return (
        <>
            <SpeedrunAPIKeyModal refetchSocials={refetchSocials} ref={speedrunAPIKeyModalRef} />
            <section className="mb-[1em] flex flex-col flex-wrap content-start">
                <div className="flex flex-wrap gap-[1em] rounded-[10px] bg-[#1a191941] p-[2em]">
                    {session.user.profiles.map(profile => (
                        <Link
                            key={profile.destinyMembershipId}
                            href={`/profile/${profile.destinyMembershipId}`}>
                            <AccountButton>
                                View Profile (
                                {bungieMembershipTypeMap[profile.destinyMembershipType]})
                            </AccountButton>
                        </Link>
                    ))}
                    <AccountButton onClick={() => AuthClient.signIn()}>
                        Sign in with a different bungie account
                    </AccountButton>
                    <AccountButton onClick={() => void AuthClient.signOut({ callbackUrl: "/" })}>
                        Log Out
                    </AccountButton>
                    <AccountButton
                        onClick={() => {
                            if (
                                window.confirm(
                                    "Are you sure you want to delete your RaidHub account?"
                                )
                            ) {
                                deleteUserMutation()
                            }
                        }}
                        className="bg-[rgb(225,51,51)] text-white">
                        {"Delete Account"}
                    </AccountButton>
                </div>
            </section>
            <section className="mb-[1em] flex flex-col flex-wrap content-start">
                <h2>Manage Account</h2>
                <IconUploadForm />
            </section>
            <section className="mb-[1em]">
                <h2>Manage Connections</h2>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,450px))] gap-[2em]">
                    {linkedProviders
                        .filter(provider => socialNames?.get(provider.id))
                        .map(provider => (
                            <Connection
                                key={provider.id}
                                unlink={() => unlinkAccountFromUser({ providerId: provider.id })}
                                link={() => undefined}
                                serviceName={provider.name}
                                username={socialNames?.get(provider.id) ?? null}
                                Icon={provider.Icon}
                            />
                        ))}
                    <Connection
                        unlink={() => unlinkAccountFromUser({ providerId: "speedrun" })}
                        link={() => speedrunAPIKeyModalRef.current?.showModal()}
                        serviceName="Speedrun.com"
                        username={socialNames?.get("speedrun") ?? null}
                        Icon={props => <SpeedrunIcon {...props} />}
                    />
                </div>
            </section>
        </>
    )
}

export default Account
