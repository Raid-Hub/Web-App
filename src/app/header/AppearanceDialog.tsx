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
import { SITE_LANGUAGES, SiteLanguages } from "~/lib/i18n/siteLanguages"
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
import appearance from "~/messages/en/appearance.json"

type AppearanceKey = keyof typeof appearance

const DOT_LABEL_KEYS: Record<DotKind, AppearanceKey> = {
    success: "dots.success",
    fail: "dots.fail",
    flawless: "dots.flawless",
    taxi: "dots.taxi",
    blacklisted: "dots.blacklisted"
}

const THEME_LABEL_KEYS: Record<Exclude<ThemeId, "default">, AppearanceKey> = {
    midnight: "theme.midnight",
    forest: "theme.forest",
    crimson: "theme.crimson",
    mono: "theme.mono"
}

const BROWSER_LANGUAGE = "browser"

export default function AppearanceDialog(props: {
    open: boolean
    onOpenChange: (open: boolean) => void
}) {
    const [settings, setSettings] = useState(() => AppearanceSettings.read())
    const { browserManifestLanguage } = useLocale()
    const { t } = useTranslations("appearance", appearance)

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
                    <DialogTitle>{t("title")}</DialogTitle>
                    <DialogDescription>{t("description")}</DialogDescription>
                </DialogHeader>

                <section aria-labelledby="appearance-theme" className="space-y-2">
                    <h3
                        id="appearance-theme"
                        className="text-subtle text-xs font-semibold tracking-wider uppercase">
                        {t("theme.heading")}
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
                                    "border-line flex cursor-pointer flex-col gap-1 rounded-md border p-1 text-xs",
                                    settings.theme === id && "border-foreground"
                                )}>
                                <span className="bg-panel flex h-8 w-full items-end overflow-hidden rounded-sm bg-(image:--site-gradient)">
                                    <span className="bg-logo h-2 w-full" />
                                </span>
                                {id === "default" ? "RaidHub" : t(THEME_LABEL_KEYS[id])}
                            </button>
                        ))}
                    </div>
                    <label className="flex items-center gap-3 text-sm">
                        <input
                            type="checkbox"
                            checked={settings.roundedCorners}
                            onChange={event =>
                                update({ ...settings, roundedCorners: event.target.checked })
                            }
                        />
                        <span>{t("theme.roundedCorners")}</span>
                    </label>
                </section>

                <section aria-labelledby="appearance-dots" className="space-y-2">
                    <div className="flex items-center justify-between">
                        <h3
                            id="appearance-dots"
                            className="text-subtle text-xs font-semibold tracking-wider uppercase">
                            {t("dots.heading")}
                        </h3>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={!Object.keys(settings.dotColors).length}
                            onClick={() => update({ ...settings, dotColors: {} })}>
                            {t("dots.resetAll")}
                        </Button>
                    </div>
                    <ul className="space-y-2">
                        {DOT_KINDS.map(kind => (
                            <li key={kind} className="flex items-center gap-3 text-sm">
                                <input
                                    type="color"
                                    aria-label={t("dots.colorLabel", {
                                        kind: t(DOT_LABEL_KEYS[kind])
                                    })}
                                    className="h-8 w-10 cursor-pointer border-0 bg-transparent p-0 [&::-moz-color-swatch]:rounded-sm [&::-webkit-color-swatch]:rounded-sm"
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
                                    {t("dots.reset")}
                                </Button>
                            </li>
                        ))}
                    </ul>
                </section>

                <section aria-labelledby="appearance-layout" className="space-y-2">
                    <h3
                        id="appearance-layout"
                        className="text-subtle text-xs font-semibold tracking-wider uppercase">
                        {t("layout.heading")}
                    </h3>
                    <label className="flex items-center gap-3 text-sm">
                        <input
                            type="checkbox"
                            checked={settings.profileCompact}
                            onChange={event =>
                                update({ ...settings, profileCompact: event.target.checked })
                            }
                        />
                        <span>{t("layout.compact")}</span>
                    </label>
                    <label className="flex items-center gap-3 text-sm">
                        <input
                            type="checkbox"
                            checked={settings.profileFullWidth}
                            onChange={event =>
                                update({ ...settings, profileFullWidth: event.target.checked })
                            }
                        />
                        <span>{t("layout.fullWidth")}</span>
                    </label>
                </section>

                <section aria-labelledby="appearance-site-language" className="space-y-2">
                    <h3
                        id="appearance-site-language"
                        className="text-subtle text-xs font-semibold tracking-wider uppercase">
                        {t("siteLanguage.heading")}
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
                                    {SiteLanguages.optionLabel(id)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <p className="text-subtle text-xs">{t("siteLanguage.note")}</p>
                </section>

                <section aria-labelledby="appearance-language" className="space-y-2">
                    <h3
                        id="appearance-language"
                        className="text-subtle text-xs font-semibold tracking-wider uppercase">
                        {t("destinyLanguage.heading")}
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
                                {t("destinyLanguage.matchBrowser", {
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
                    <p className="text-subtle text-xs">{t("destinyLanguage.note")}</p>
                </section>
            </DialogContent>
        </Dialog>
    )
}
