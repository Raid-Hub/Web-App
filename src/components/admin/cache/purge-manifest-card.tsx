"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import admin from "~/messages/en/admin.json"
import { Button } from "~/shad/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "~/shad/card"

export function PurgeManifestCard({ purge }: { purge: () => Promise<void> }) {
    const { t } = useTranslations("admin", admin)

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>{t("cacheCardTitle")}</CardTitle>
                <CardDescription>{t("cacheCardDescription")}</CardDescription>
            </CardHeader>
            <CardContent>
                <form action={purge} className="space-y-4">
                    <div className="text-muted-foreground text-sm">{t("cacheBody")}</div>
                    <Button type="submit" className="w-full">
                        {t("cacheRefresh")}
                    </Button>
                </form>
            </CardContent>
            <CardFooter className="text-muted-foreground mb-2 text-xs">
                {t("cacheFooter")}
            </CardFooter>
        </Card>
    )
}
