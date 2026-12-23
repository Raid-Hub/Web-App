import { Suspense, type ReactNode } from "react"
import { Skeleton } from "~/shad/skeleton"
import { LinkedAccountNotice } from "./LinkedAccountNotice"
import { RaidsWrapper } from "./raids/RaidsWrapper"
import { CurrentActivity } from "./transitory/CurrentActivity"
import { LatestRaid } from "./transitory/LatestRaid"
import { UserCard } from "./user/UserCard"

const TransitorySuspense = ({
    destinyMembershipId,
    slot,
    children
}: {
    destinyMembershipId: string
    slot: string
    children: ReactNode
}) => (
    <Suspense
        key={`${slot}-${destinyMembershipId}`}
        fallback={
            <Skeleton
                className="h-full min-h-[250px] w-full min-w-[200px] rounded-[inherit] bg-[rgb(20_20_20/0.75)]"
                style={{ width: "min(100%, 800px)", minHeight: "250px" }}
            />
        }>
        {children}
    </Suspense>
)

export const ProfilePage = ({ destinyMembershipId }: { destinyMembershipId: string }) => (
    <div className="flex flex-col items-start justify-center gap-6">
        <div className="flex max-w-full min-w-full flex-col items-stretch justify-start gap-4">
            <LinkedAccountNotice />
            <UserCard />
            <div className="flex grow basis-full flex-row flex-wrap items-stretch justify-start gap-4">
                <TransitorySuspense destinyMembershipId={destinyMembershipId} slot="current">
                    <CurrentActivity />
                </TransitorySuspense>
                <TransitorySuspense destinyMembershipId={destinyMembershipId} slot="latest">
                    <LatestRaid />
                </TransitorySuspense>
            </div>
        </div>
        <RaidsWrapper />
    </div>
)
