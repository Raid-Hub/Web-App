import { type SVGComponent } from "~/components/SVG"
import { AccountButton } from "./AccountButton"

export default function Connection({
    unlink,
    link,
    serviceName,
    username,
    Icon
}: {
    username: string | null
    serviceName: string
    link: () => void
    unlink: () => void
    Icon: SVGComponent
}) {
    const canLink = !username

    return (
        <div className="rounded-[10px] bg-[#1a191941] p-[2em]">
            <div className="mb-[1em] flex flex-row justify-start gap-[1em]">
                <h3 className="m-0">{serviceName}</h3>
                <i>{username}</i>
                <div className="ml-auto">
                    <Icon color="white" sx={35} className="size-8 text-white" />
                </div>
            </div>
            <div className="flex flex-wrap gap-[1em]">
                <AccountButton onClick={link} disabled={!canLink}>
                    Add {serviceName}
                </AccountButton>
                <AccountButton onClick={unlink} disabled={canLink}>
                    Unlink {serviceName}
                </AccountButton>
            </div>
        </div>
    )
}
