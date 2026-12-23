"use client"

import { useLocale } from "~/components/providers/LocaleManager"
import { KEYBOARD_SHORTCUTS } from "~/lib/navigation/shortcuts"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "~/shad/dialog"

function ShortcutKeys({ keys, modKey }: { keys: readonly string[]; modKey: string }) {
    return (
        <span className="flex items-center gap-1">
            {keys.map(key => {
                const label =
                    key === "mod"
                        ? modKey
                        : key === "shift"
                          ? "⇧"
                          : key.length === 1
                            ? key.toUpperCase()
                            : key

                return (
                    <kbd
                        key={key}
                        className="bg-raise text-foreground px-1.5 py-0.5 text-xs font-medium">
                        {label}
                    </kbd>
                )
            })}
        </span>
    )
}

export function ShortcutsDialog(props: { open: boolean; onOpenChange: (open: boolean) => void }) {
    const { device } = useLocale()
    const modKey = device.isApple ? "⌘" : "Ctrl"

    return (
        <Dialog open={props.open} onOpenChange={props.onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Keyboard shortcuts</DialogTitle>
                    <DialogDescription>
                        On a profile page, Teammates and Instance Finder switch tabs. Elsewhere,
                        they open your profile on that tab. With a player open on a PGCR, the arrow
                        keys switch players in list order.
                    </DialogDescription>
                </DialogHeader>
                <ul className="space-y-2">
                    {KEYBOARD_SHORTCUTS.map(shortcut => (
                        <li
                            key={shortcut.label}
                            className="flex items-center justify-between gap-4 text-sm">
                            <span>{shortcut.label}</span>
                            <ShortcutKeys keys={shortcut.keys} modKey={modKey} />
                        </li>
                    ))}
                </ul>
            </DialogContent>
        </Dialog>
    )
}
