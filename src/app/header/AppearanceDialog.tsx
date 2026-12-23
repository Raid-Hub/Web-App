"use client"

import { useEffect, useState } from "react"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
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
import { SITE_LANGUAGES, SiteLanguages, type SiteLanguage } from "~/lib/i18n/siteLanguages"
import { type MessageKey } from "~/lib/i18n/translator"
import {
    AppearanceSettings,
    DOT_KINDS,
    MANIFEST_LANGUAGES,
    MANIFEST_LANGUAGE_LABELS,
    THEME_IDS,
    type DotKind,
    type ThemeId
} from "~/lib/storage/appearanceSettings"
import { cn } from "~/lib/tw"

const DOT_LABEL_KEYS: Record<DotKind, MessageKey> = {
    success: "appearance.dots.success",
    fail: "appearance.dots.fail",
    flawless: "appearance.dots.flawless",
    taxi: "appearance.dots.taxi",
    blacklisted: "appearance.dots.blacklisted"
}

const THEME_LABEL_KEYS: Record<Exclude<ThemeId, "default">, MessageKey> = {
    midnight: "appearance.theme.midnight",
    forest: "appearance.theme.forest",
    crimson: "appearance.theme.crimson",
    mono: "appearance.theme.mono"
}

const BROWSER_LANGUAGE = "browser"

export default function AppearanceDialog(props: {
    open: boolean
    onOpenChange: (open: boolean) => void
}) {
    const [settings, setSettings] = useState(() => AppearanceSettings.read())
    const { browserManifestLanguage } = useLocale()
    const { t } = useTranslations()

    useEffect(() => {
        if (props.open) setSettings(AppearanceSettings.read())
    }, [props.open])

    const siteLanguageOption = (id: SiteLanguage) =>
        SiteLanguages.machineTranslated[id]
            ? `${SiteLanguages.labels[id]} (${t("appearance.siteLanguage.machineTranslated")})`
            : SiteLanguages.labels[id]

    const update = (next: typeof settings) => {
        setSettings(next)
        AppearanceSettings.write(next)
    }

    return (
        <Dialog open={props.open} onOpenChange={props.onOpenChange}>
            <DialogContent className="max-h-[90svh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{t("appearance.title")}</DialogTitle>
                    <DialogDescription>{t("appearance.description")}</DialogDescription>
                </DialogHeader>

                <section aria-labelledby="appearance-theme" className="space-y-2">
                    <h3
                        id="appearance-theme"
                        className="text-subtle text-xs font-semibold tracking-wider uppercase">
                        {t("appearance.theme.heading")}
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
                                {id === "default" ? "RaidHub" : t(THEME_LABEL_KEYS[id])}
                            </button>
                        ))}
                    </div>
                </section>

                <section aria-labelledby="appearance-dots" className="space-y-2">
                    <div className="flex items-center justify-between">
                        <h3
                            id="appearance-dots"
                            className="text-subtle text-xs font-semibold tracking-wider uppercase">
                            {t("appearance.dots.heading")}
                        </h3>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={!Object.keys(settings.dotColors).length}
                            onClick={() => update({ ...settings, dotColors: {} })}>
                            {t("appearance.dots.resetAll")}
                        </Button>
                    </div>
                    <ul className="space-y-2">
                        {DOT_KINDS.map(kind => (
                            <li key={kind} className="flex items-center gap-3 text-sm">
                                <input
                                    type="color"
                                    aria-label={t("appearance.dots.colorLabel", {
                                        kind: t(DOT_LABEL_KEYS[kind])
                                    })}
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
                                <span className="flex-1">{t(DOT_LABEL_KEYS[kind])}</span>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    disabled={!settings.dotColors[kind]}
                                    onClick={() =>
                                        update(AppearanceSettings.withoutDotColor(settings, kind))
                                    }>
                                    {t("appearance.dots.reset")}
                                </Button>
                            </li>
                        ))}
                    </ul>
                </section>

                <section aria-labelledby="appearance-layout" className="space-y-2">
                    <h3
                        id="appearance-layout"
                        className="text-subtle text-xs font-semibold tracking-wider uppercase">
                        {t("appearance.layout.heading")}
                    </h3>
                    <label className="flex items-center gap-3 text-sm">
                        <input
                            type="checkbox"
                            checked={settings.profileCompact}
                            onChange={event =>
                                update({ ...settings, profileCompact: event.target.checked })
                            }
                        />
                        <span>{t("appearance.layout.compact")}</span>
                    </label>
                    <label className="flex items-center gap-3 text-sm">
                        <input
                            type="checkbox"
                            checked={settings.profileFullWidth}
                            onChange={event =>
                                update({ ...settings, profileFullWidth: event.target.checked })
                            }
                        />
                        <span>{t("appearance.layout.fullWidth")}</span>
                    </label>
                </section>

                <section aria-labelledby="appearance-site-language" className="space-y-2">
                    <h3
                        id="appearance-site-language"
                        className="text-subtle text-xs font-semibold tracking-wider uppercase">
                        {t("appearance.siteLanguage.heading")}
                    </h3>
                    <Select
                        value={settings.siteLanguage ?? "en"}
                        onValueChange={value =>
                            update({ ...settings, siteLanguage: SiteLanguages.parse(value) })
                        }>
                        <SelectTrigger
                            aria-labelledby="appearance-site-language"
                            className="border-line w-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {SITE_LANGUAGES.map(id => (
                                <SelectItem key={id} value={id}>
                                    {siteLanguageOption(id)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <p className="text-subtle text-xs">{t("appearance.siteLanguage.note")}</p>
                </section>

                <section aria-labelledby="appearance-language" className="space-y-2">
                    <h3
                        id="appearance-language"
                        className="text-subtle text-xs font-semibold tracking-wider uppercase">
                        {t("appearance.destinyLanguage.heading")}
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
                                {t("appearance.destinyLanguage.matchBrowser", {
                                    language: MANIFEST_LANGUAGE_LABELS[browserManifestLanguage]
                                })}
                            </SelectItem>
                            {MANIFEST_LANGUAGES.map(id => (
                                <SelectItem key={id} value={id}>
                                    {MANIFEST_LANGUAGE_LABELS[id]}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <p className="text-subtle text-xs">{t("appearance.destinyLanguage.note")}</p>
                </section>
            </DialogContent>
        </Dialog>
    )
}
