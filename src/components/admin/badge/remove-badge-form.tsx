"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMemo } from "react"
import { useForm } from "react-hook-form"
import z from "zod"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { trpc } from "~/lib/trpc"
import adminBadges from "~/messages/en/admin-badges.json"

import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/shad/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "~/shad/form"
import { Input } from "~/shad/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shad/select"

type FormValues = {
    destinyMembershipId: string
    badgeId: string
}

export function RemoveBadgeForm() {
    const { mutate, isLoading, isError, error, isSuccess, data } =
        trpc.admin.removeBadge.useMutation()
    const { data: allBadges } = trpc.admin.listBadges.useQuery()
    const { t } = useTranslations("admin-badges", adminBadges)
    const formSchema = useMemo(
        () =>
            z.object({
                destinyMembershipId: z.string().min(1, { message: t("membershipIdRequired") }),
                badgeId: z.string().min(1, { message: t("badgeRequired") })
            }),
        [t]
    )

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            destinyMembershipId: "",
            badgeId: ""
        }
    })

    function onSubmit(values: FormValues) {
        mutate(values)
    }

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>{t("removeTitle")}</CardTitle>
                <CardDescription>{t("removeDescription")}</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="destinyMembershipId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("membershipIdLabel")}</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="number"
                                            placeholder={t("membershipIdPlaceholder")}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="badgeId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("badgeLabel")}</FormLabel>
                                    <Select
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder={t("badgePlaceholder")} />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {allBadges?.map(badge => (
                                                <SelectItem key={badge.id} value={badge.id}>
                                                    {badge.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button
                            type="submit"
                            disabled={isLoading}
                            variant="destructive"
                            className="w-full">
                            {isLoading ? t("removeSubmitting") : t("removeSubmit")}
                        </Button>

                        {isError && (
                            <Alert variant="error" className="mt-4">
                                <pre className="min-w-0 overflow-auto">
                                    {JSON.stringify(error.data, null, 2)}
                                </pre>
                            </Alert>
                        )}

                        {isSuccess && (
                            <Alert variant="info" className="mt-4 flex-col gap-1">
                                <div className="font-medium">
                                    {t("removeSuccessTitle", { name: data.name ?? "" })}
                                </div>
                                {data.badges.length > 0 ? (
                                    <ul className="mt-2 list-inside list-disc">
                                        {data.badges.map(badge => (
                                            <li key={badge.id}>{badge.name}</li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-muted-foreground mt-2">
                                        {t("removeNoneRemaining")}
                                    </p>
                                )}
                            </Alert>
                        )}
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}
