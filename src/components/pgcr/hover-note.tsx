"use client"

import { useState, type ReactNode } from "react"

export const HoverNote = (props: { note: string | null; children: ReactNode }) => {
    const [position, setPosition] = useState<{ x: number; y: number } | null>(null)

    return (
        <div
            onPointerEnter={event => setPosition({ x: event.clientX, y: event.clientY })}
            onPointerMove={event => setPosition({ x: event.clientX, y: event.clientY })}
            onPointerLeave={() => setPosition(null)}>
            {props.children}
            {props.note && position && (
                <div
                    role="tooltip"
                    style={{ left: position.x + 12, top: position.y + 16 }}
                    className="bg-popover text-popover-foreground border-line pointer-events-none fixed z-50 max-w-64 border px-2.5 py-1.5 text-xs shadow-lg">
                    {props.note}
                </div>
            )}
        </div>
    )
}
