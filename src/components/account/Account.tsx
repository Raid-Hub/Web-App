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
import { Button } from "~/shad/button"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "~/shad/table"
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
            <section className="mb-8 flex flex-wrap gap-2">
                {session.user.profiles.map(profile => (
                    <Button key={profile.destinyMembershipId} variant="outline" size="sm" asChild>
                        <Link href={`/profile/${profile.destinyMembershipId}`}>
                            View Profile ({bungieMembershipTypeMap[profile.destinyMembershipType]})
                        </Link>
                    </Button>
                ))}
                <Button variant="outline" size="sm" onClick={() => AuthClient.signIn()}>
                    Sign in with a different bungie account
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void AuthClient.signOut({ callbackUrl: "/" })}>
                    Log Out
                </Button>
                <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                        if (
                            window.confirm("Are you sure you want to delete your RaidHub account?")
                        ) {
                            deleteUserMutation()
                        }
                    }}>
                    Delete Account
                </Button>
            </section>
            <section className="mb-8">
                <h2 className="mb-3 text-lg font-semibold">Manage Account</h2>
                <IconUploadForm />
            </section>
            <section>
                <h2 className="mb-3 text-lg font-semibold">Manage Connections</h2>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Service</TableHead>
                            <TableHead>Account</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {linkedProviders
                            .filter(provider => socialNames?.get(provider.id))
                            .map(provider => (
                                <Connection
                                    key={provider.id}
                                    unlink={() =>
                                        unlinkAccountFromUser({ providerId: provider.id })
                                    }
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
                    </TableBody>
                </Table>
            </section>
        </>
    )
}

export default Account
