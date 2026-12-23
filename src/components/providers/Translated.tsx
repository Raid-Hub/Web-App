"use client"

import { type MessageKey } from "~/lib/i18n/translator"
import { useTranslations } from "./SiteLanguageProvider"

/** Translated text for server components, which cannot call the hook themselves. */
export const Translated = (props: { messageKey: MessageKey }) => {
    const { t } = useTranslations()
    return <>{t(props.messageKey)}</>
}
