import { Suspense, type ReactNode } from "react"
import { Loading } from "~/components/Loading"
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
            <Loading
                $fill
                $minHeight="250px"
                $alpha={0.75}
                $minWidth="200px"
                style={{ width: "min(100%, 800px)", minHeight: "250px" }}
            />
        }>
        {children}
    </Suspense>
)

export const ProfilePage = ({ destinyMembershipId }: { destinyMembershipId: string }) => (
    <div className="flex flex-col items-start justify-center gap-6">
        <div className="flex max-w-full min-w-full flex-col items-stretch justify-start gap-4">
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
