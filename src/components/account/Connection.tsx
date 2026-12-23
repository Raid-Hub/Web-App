import { type SVGComponent } from "~/components/SVG"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import account from "~/messages/en/account.json"
import { Button } from "~/shad/button"
import { TableCell, TableRow } from "~/shad/table"

export default function Connection({
    unlink,
    link,
    serviceName,
    username,
    Icon
}: {
    username: string | null
    serviceName: string
    link: () => void
    unlink: () => void
    Icon: SVGComponent
}) {
    const { t } = useTranslations("account", account)
    const canLink = !username

    return (
        <TableRow>
            <TableCell>
                <span className="flex items-center gap-3 font-semibold">
                    <Icon color="white" sx={20} className="size-5 text-white" />
                    {serviceName}
                </span>
            </TableCell>
            <TableCell className="text-muted-foreground">{username ?? t("notLinked")}</TableCell>
            <TableCell>
                <span className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={link} disabled={!canLink}>
                        {t("addService", { service: serviceName })}
                    </Button>
                    <Button variant="destructive" size="sm" onClick={unlink} disabled={canLink}>
                        {t("unlinkService", { service: serviceName })}
                    </Button>
                </span>
            </TableCell>
        </TableRow>
    )
}
