import Image from "next/image"
import { z } from "zod"
import { useFormatLocale, useTranslations } from "~/components/providers/SiteLanguageProvider"
import { bungieProfileIconUrl } from "~/lib/destiny"
import { formattedTimeSince } from "~/lib/presentation/dates"
import { formattedNumber, secondsToYDHMS } from "~/lib/presentation/formatting"
import adminQuery from "~/messages/en/admin-query.json"

function BungieIconCell({ value }: { value: string }) {
    const { t } = useTranslations("admin-query", adminQuery)
    const url = z.string().url().safeParse(bungieProfileIconUrl(value))
    return url.success ? (
        <Image src={url.data} width={50} height={50} alt="" unoptimized />
    ) : (
        <span>{t("invalidImage")}</span>
    )
}

function DurationCell({ value }: { value: number }) {
    const formatLocale = useFormatLocale()
    return <>{secondsToYDHMS(value, 5, formatLocale)}</>
}

export const ColumnFormats = {
    string: (props: { value: string }) => <>{props.value.toString()}</>,
    number: (props: { value: number }) => <>{formattedNumber(props.value, "en-US")}</>,
    time: (props: { value: string }) => (
        <>
            {new Date(props.value).toLocaleTimeString(undefined, {
                timeZone: "America/Los_Angeles"
            })}
        </>
    ),
    date: (props: { value: string }) => <>{new Date(props.value).toLocaleDateString()}</>,
    datetime: (props: { value: string }) => <>{new Date(props.value).toLocaleString()}</>,
    duration: (props: { value: number }) => <DurationCell {...props} />,
    bungieIcon: (props: { value: string }) => <BungieIconCell value={props.value} />,
    timeSince: (props: { value: string }) => <>{formattedTimeSince(new Date(props.value))}</>
}
