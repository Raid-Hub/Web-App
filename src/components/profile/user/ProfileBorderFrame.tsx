import { type ReactNode } from "react"
import { type ProfileBorder } from "~/lib/profile/ProfileBorders"
import { cn } from "~/lib/tw"

type Props = {
    border: ProfileBorder
    /** Sets the outer size; the frame never grows past it, so choosing a border does not move the page. */
    className?: string
    children: ReactNode
}

/** Draws a border as a layer behind its child, inside the child's own box. The layer is oversized and clipped so its corners stay covered while it turns. The default draws nothing. */
export function ProfileBorderFrame({ border, className, children }: Props) {
    return (
        <div className={cn("relative shrink-0", className)}>
            {border.id !== null && (
                <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg">
                    <span
                        className={cn(
                            "absolute -inset-1/4",
                            border.ring,
                            border.animated &&
                                "animate-[spin_10s_linear_infinite] motion-reduce:animate-none"
                        )}
                    />
                </span>
            )}
            <div
                className={cn(
                    "absolute overflow-hidden rounded-md",
                    border.id === null ? "inset-0" : "inset-[3px]"
                )}>
                {children}
            </div>
            {border.id !== null && (
                <span
                    aria-hidden
                    className="pointer-events-none absolute inset-[3px] rounded-md shadow-[inset_0_0_8px_2px_rgba(0,0,0,0.55)]"
                />
            )}
        </div>
    )
}
