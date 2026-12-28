"use client"

import { ChevronsUpDown } from "lucide-react"
import Link from "next/link"
import { DiscordIcon } from "~/components/icons/DiscordIcon"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { SITE_LANGUAGES, SiteLanguages } from "~/lib/i18n/siteLanguages"
import { AppearanceSettings } from "~/lib/storage/appearanceSettings"
import footer from "~/messages/en/footer.json"
import { Button } from "~/shad/button"
import { HeaderLogo } from "../header/HeaderLogo"

export const FooterBrand = () => {
    const { t, language } = useTranslations("footer", footer)

    return (
        <div className="flex flex-col items-start gap-5">
            <Link href="/" className="focus-visible:ring-ring outline-none focus-visible:ring-2">
                <HeaderLogo />
            </Link>
            <p className="text-muted-foreground max-w-60 leading-relaxed">{t("tagline")}</p>
            <div className="flex w-full max-w-60 flex-col gap-2">
                <Button asChild variant="outline" className="justify-start">
                    <a href="https://discord.raidhub.io" target="_blank" rel="noopener noreferrer">
                        <DiscordIcon aria-hidden />
                        {t("discord")}
                    </a>
                </Button>
                <div className="relative">
                    <select
                        aria-label={t("language")}
                        value={language}
                        onChange={event =>
                            AppearanceSettings.write({
                                ...AppearanceSettings.read(),
                                siteLanguage: SiteLanguages.parse(event.target.value)
                            })
                        }
                        className="border-line bg-background text-muted-foreground hover:text-foreground focus-visible:ring-ring h-9 w-full cursor-pointer appearance-none truncate rounded-md border pr-8 pl-3 transition-colors outline-none focus-visible:ring-2">
                        {SITE_LANGUAGES.map(id => (
                            <option key={id} value={id}>
                                {SiteLanguages.optionLabel(id)}
                            </option>
                        ))}
                    </select>
                    <ChevronsUpDown
                        aria-hidden
                        className="text-subtle pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2"
                    />
                </div>
            </div>
        </div>
    )
}
