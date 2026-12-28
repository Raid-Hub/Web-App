"use client"

import { useState, type ReactNode } from "react"

export const HoverNote = (props: {
    note: string | null
    children: ReactNode
    className?: string
}) => {
    const [position, setPosition] = useState<{ x: number; y: number } | null>(null)

    return (
        <span
            className={props.className}
            onPointerEnter={event => setPosition({ x: event.clientX, y: event.clientY })}
            onPointerMove={event => setPosition({ x: event.clientX, y: event.clientY })}
            onPointerLeave={() => setPosition(null)}>
            {props.children}
            {props.note && position && (
                <span
                    role="tooltip"
                    style={{ left: position.x + 12, top: position.y + 16 }}
                    className="bg-popover text-popover-foreground border-line pointer-events-none fixed z-50 max-w-64 rounded-md border px-2.5 py-1.5 text-xs shadow-lg">
                    {props.note}
                </span>
            )}
        </span>
    )
}
