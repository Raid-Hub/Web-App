"use client"

import { useEffect, useState } from "react"
import { useLocale } from "~/components/providers/LocaleManager"
import { Button } from "~/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle
} from "~/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "~/components/ui/select"
import {
    AppearanceSettings,
    DOT_KINDS,
    MANIFEST_LANGUAGES,
    MANIFEST_LANGUAGE_LABELS,
    THEME_IDS,
    THEME_LABELS,
    type DotKind
} from "~/lib/storage/appearanceSettings"
import { cn } from "~/lib/tw"

const DOT_LABELS: Record<DotKind, string> = {
    success: "Complete",
    fail: "Incomplete",
    flawless: "Flawless completion",
    taxi: "Completed without this player",
    blacklisted: "Blacklisted"
}

const BROWSER_LANGUAGE = "browser"

export default function AppearanceDialog(props: {
    open: boolean
    onOpenChange: (open: boolean) => void
}) {
    const [settings, setSettings] = useState(() => AppearanceSettings.read())
    const { browserManifestLanguage } = useLocale()

    useEffect(() => {
        if (props.open) setSettings(AppearanceSettings.read())
    }, [props.open])

    const update = (next: typeof settings) => {
        setSettings(next)
        AppearanceSettings.write(next)
    }

    return (
        <Dialog open={props.open} onOpenChange={props.onOpenChange}>
            <DialogContent className="max-h-[90svh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Appearance</DialogTitle>
                    <DialogDescription>
                        Saved in this browser only. Nobody else sees these choices.
                    </DialogDescription>
                </DialogHeader>

                <section aria-labelledby="appearance-theme" className="space-y-2">
                    <h3
                        id="appearance-theme"
                        className="text-subtle text-xs font-semibold tracking-wider uppercase">
                        Theme
                    </h3>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                        {THEME_IDS.map(id => (
                            <button
                                key={id}
                                type="button"
                                data-theme={id}
                                aria-pressed={settings.theme === id}
                                onClick={() => update({ ...settings, theme: id })}
                                className={cn(
                                    "border-line flex cursor-pointer flex-col gap-1 border p-1 text-xs",
                                    settings.theme === id && "border-foreground"
                                )}>
                                <span
                                    className="flex h-8 w-full items-end"
                                    style={{ backgroundImage: "var(--site-gradient)" }}>
                                    <span className="bg-logo h-1 w-full" />
                                </span>
                                {THEME_LABELS[id]}
                            </button>
                        ))}
                    </div>
                </section>

                <section aria-labelledby="appearance-dots" className="space-y-2">
                    <div className="flex items-center justify-between">
                        <h3
                            id="appearance-dots"
                            className="text-subtle text-xs font-semibold tracking-wider uppercase">
                            Dot colors
                        </h3>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={!Object.keys(settings.dotColors).length}
                            onClick={() => update({ ...settings, dotColors: {} })}>
                            Reset all
                        </Button>
                    </div>
                    <ul className="space-y-2">
                        {DOT_KINDS.map(kind => (
                            <li key={kind} className="flex items-center gap-3 text-sm">
                                <input
                                    type="color"
                                    aria-label={`${DOT_LABELS[kind]} dot color`}
                                    className="h-8 w-10 cursor-pointer border-0 bg-transparent p-0"
                                    value={
                                        settings.dotColors[kind] ??
                                        AppearanceSettings.defaultDotColor(kind)
                                    }
                                    onChange={event =>
                                        update(
                                            AppearanceSettings.withDotColor(
                                                settings,
                                                kind,
                                                event.target.value
                                            )
                                        )
                                    }
                                />
                                <span className="flex-1">{DOT_LABELS[kind]}</span>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    disabled={!settings.dotColors[kind]}
                                    onClick={() =>
                                        update(AppearanceSettings.withoutDotColor(settings, kind))
                                    }>
                                    Reset
                                </Button>
                            </li>
                        ))}
                    </ul>
                </section>

                <section aria-labelledby="appearance-layout" className="space-y-2">
                    <h3
                        id="appearance-layout"
                        className="text-subtle text-xs font-semibold tracking-wider uppercase">
                        Profile layout
                    </h3>
                    <label className="flex items-center gap-3 text-sm">
                        <input
                            type="checkbox"
                            checked={settings.profileCompact}
                            onChange={event =>
                                update({ ...settings, profileCompact: event.target.checked })
                            }
                        />
                        <span>Compact raid cards (four per row on wide screens)</span>
                    </label>
                    <label className="flex items-center gap-3 text-sm">
                        <input
                            type="checkbox"
                            checked={settings.profileFullWidth}
                            onChange={event =>
                                update({ ...settings, profileFullWidth: event.target.checked })
                            }
                        />
                        <span>Use the full screen width</span>
                    </label>
                </section>

                <section aria-labelledby="appearance-language" className="space-y-2">
                    <h3
                        id="appearance-language"
                        className="text-subtle text-xs font-semibold tracking-wider uppercase">
                        Destiny language
                    </h3>
                    <Select
                        value={settings.manifestLanguage ?? BROWSER_LANGUAGE}
                        onValueChange={value =>
                            update({
                                ...settings,
                                manifestLanguage:
                                    MANIFEST_LANGUAGES.find(id => id === value) ?? null
                            })
                        }>
                        <SelectTrigger
                            aria-labelledby="appearance-language"
                            className="border-line w-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={BROWSER_LANGUAGE}>
                                Match my browser (
                                {MANIFEST_LANGUAGE_LABELS[browserManifestLanguage]})
                            </SelectItem>
                            {MANIFEST_LANGUAGES.map(id => (
                                <SelectItem key={id} value={id}>
                                    {MANIFEST_LANGUAGE_LABELS[id]}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <p className="text-subtle text-xs">
                        Language of weapon, activity and item names from Destiny.
                    </p>
                </section>
            </DialogContent>
        </Dialog>
    )
}
