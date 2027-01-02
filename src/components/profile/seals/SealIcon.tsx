import Image from "next/image"
import { bungieProfileIconUrl } from "~/lib/destiny"
import { type RaidSeal } from "~/lib/profile/RaidSeals"
import { cn } from "~/lib/tw"

export const SealIcon = ({
    icon,
    status,
    size,
    className
}: {
    icon: string
    status: RaidSeal["status"]
    size: number
    className?: string
}) => (
    <span
        className={cn("relative block shrink-0", className)}
        style={{ width: size, height: size }}>
        <Image
            src={bungieProfileIconUrl(icon)}
            alt=""
            width={size}
            height={size}
            unoptimized
            className={cn(status !== "earned" && "opacity-25 grayscale")}
        />
        {status === "unavailable" && (
            <svg viewBox="0 0 32 32" className="absolute inset-0" aria-hidden>
                <line
                    x1="8"
                    y1="24"
                    x2="24"
                    y2="8"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    className="stroke-neutral-600"
                />
            </svg>
        )}
    </span>
)
