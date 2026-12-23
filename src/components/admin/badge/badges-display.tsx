"use client"

import { CloudflareIcon } from "~/components/CloudflareImage"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { trpc } from "~/lib/trpc"
import adminBadges from "~/messages/en/admin-badges.json"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/shad/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/shad/table"

export function BadgesDisplay() {
    const { data: allBadges, isLoading } = trpc.admin.listBadges.useQuery()
    const { t } = useTranslations("admin-badges", adminBadges)

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>{t("listTitle")}</CardTitle>
                <CardDescription>{t("listDescription")}</CardDescription>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="flex h-24 items-center justify-center">
                        <div className="text-muted-foreground text-sm">{t("listLoading")}</div>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[100px]">{t("columnId")}</TableHead>
                                <TableHead>{t("columnName")}</TableHead>
                                <TableHead>{t("columnDescription")}</TableHead>
                                <TableHead className="w-[80px]">{t("columnIcon")}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {allBadges?.map(badge => (
                                <TableRow key={badge.id}>
                                    <TableCell className="font-mono text-xs">{badge.id}</TableCell>
                                    <TableCell>{badge.name}</TableCell>
                                    <TableCell>{badge.description}</TableCell>
                                    <TableCell>
                                        <div className="relative h-10 w-10">
                                            <CloudflareIcon
                                                path={badge.icon || "/placeholder.svg"}
                                                alt={badge.name}
                                                fill
                                                className="object-contain"
                                            />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    )
}
