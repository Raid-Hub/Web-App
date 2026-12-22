import { type CSSProperties, type ReactNode } from "react"

export const Latest = ({ playerCount, children }: { playerCount: number; children: ReactNode }) => (
    <div
        className="relative min-w-[var(--w)] basis-[var(--w)] max-lg:flex-1"
        style={
            {
                "--w": `calc(min(100%, ${Math.min(Math.max(0, playerCount - 3), 6) * 100 + 400}px))`
            } as CSSProperties
        }>
        {children}
    </div>
)
