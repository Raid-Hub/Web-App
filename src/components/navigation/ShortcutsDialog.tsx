"use client"

import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { KEYBOARD_SHORTCUTS } from "~/lib/navigation/shortcuts"
import shortcuts from "~/messages/en/shortcuts.json"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "~/shad/dialog"

function ShortcutKeys({ keys, isApple }: { keys: readonly string[]; isApple: boolean }) {
    const modKey = isApple ? "⌘" : "Ctrl"

    return (
        <span className="flex items-center gap-1">
            {keys.map(key => {
                const label =
                    key === "mod"
                        ? modKey
                        : key === "historyMod"
                          ? isApple
                              ? modKey
                              : "Alt"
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
    const { t } = useTranslations("shortcuts", shortcuts)
    return (
        <Dialog open={props.open} onOpenChange={props.onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t("title")}</DialogTitle>
                    <DialogDescription>{t("description")}</DialogDescription>
                </DialogHeader>
                <ul className="space-y-2">
                    {KEYBOARD_SHORTCUTS.map(shortcut => (
                        <li
                            key={shortcut.labelKey}
                            className="flex items-center justify-between gap-4 text-sm">
                            <span>{t(shortcut.labelKey)}</span>
                            <ShortcutKeys keys={shortcut.keys} isApple={device.isApple} />
                        </li>
                    ))}
                </ul>
            </DialogContent>
        </Dialog>
    )
}
