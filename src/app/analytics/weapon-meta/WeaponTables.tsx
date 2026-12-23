import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import weaponMeta from "~/messages/en/analytics-weapon-meta.json"
import { useRaidHubWeeklyWeaponMeta } from "~/services/raidhub/useRaidHubWeeklyWeaponMeta"
import { WeaponTable } from "./WeaponTable"

export const WeaponTables = ({ sort, count }: { sort: "kills" | "usage"; count: number }) => {
    const { t } = useTranslations("analytics-weapon-meta", weaponMeta)
    const query = useRaidHubWeeklyWeaponMeta({ sort, count })

    if (query.isLoading) return <div>{t("loading")}</div>
    if (query.isError) return <div>{t("error", { message: query.error.message })}</div>

    return (
        <div className="grid gap-8 md:grid-cols-3">
            <WeaponTable slot="kinetic" data={query.data.kinetic} />
            <WeaponTable slot="energy" data={query.data.energy} />
            <WeaponTable slot="power" data={query.data.power} />
        </div>
    )
}
