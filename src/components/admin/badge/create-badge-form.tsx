"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Image from "next/image"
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
import { Textarea } from "~/shad/textarea"

type FormValues = {
    id: string
    name: string
    description: string
    iconFileName: string
}

export function CreateBadgeForm() {
    const utils = trpc.useUtils()
    const { t } = useTranslations("admin-badges", adminBadges)
    const formSchema = useMemo(
        () =>
            z.object({
                id: z.string().min(1, { message: t("badgeIdRequired") }),
                name: z.string().min(1, { message: t("badgeNameRequired") }),
                description: z.string().min(1, { message: t("descriptionRequired") }),
                iconFileName: z.string().min(1, { message: t("iconFilenameRequired") })
            }),
        [t]
    )
    const { mutate, isLoading, isError, error, isSuccess, data } =
        trpc.admin.createBadge.useMutation({
            onSuccess: () => {
                void utils.admin.listBadges.refetch()
            }
        })

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            id: "",
            name: "",
            description: "",
            iconFileName: ""
        }
    })

    function onSubmit(values: FormValues) {
        mutate(values)
    }

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>{t("createTitle")}</CardTitle>
                <CardDescription>{t("createDescription")}</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="id"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("createIdLabel")}</FormLabel>
                                    <FormControl>
                                        <Input placeholder={t("createIdPlaceholder")} {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("createNameLabel")}</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder={t("createNamePlaceholder")}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("createDescriptionLabel")}</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder={t("createDescriptionPlaceholder")}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="iconFileName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("createIconLabel")}</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder={t("createIconPlaceholder")}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" disabled={isLoading} className="w-full">
                            {isLoading ? t("createSubmitting") : t("createSubmit")}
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
                                <div className="flex items-center gap-2">
                                    <span>
                                        {t("createSuccess", {
                                            id: data.id,
                                            name: data.name,
                                            description: data.description
                                        })}
                                    </span>
                                    <div className="relative h-6 w-6">
                                        <Image
                                            src={data.icon || "/placeholder.svg"}
                                            alt={data.name}
                                            fill
                                            className="object-contain"
                                        />
                                    </div>
                                </div>
                            </Alert>
                        )}
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}
