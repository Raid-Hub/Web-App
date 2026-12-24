"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMemo } from "react"
import { useForm } from "react-hook-form"
import z from "zod"
import Link from "~/components/Link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { trpc } from "~/lib/trpc"
import admin from "~/messages/en/admin.json"

import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/shad/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "~/shad/form"
import { Input } from "~/shad/input"

type FormValues = { vanity: string }

export function RemoveVanityForm() {
    const { t, rich } = useTranslations("admin", admin)
    const formSchema = useMemo(
        () => z.object({ vanity: z.string().min(1, { message: t("vanityRequired") }) }),
        [t]
    )
    const { mutate, isLoading, isError, error, isSuccess, data } =
        trpc.admin.removeVanity.useMutation()

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            vanity: ""
        }
    })

    function onSubmit(values: FormValues) {
        mutate(values)
    }

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>{t("vanityRemoveTitle")}</CardTitle>
                <CardDescription>{t("vanityRemoveDescription")}</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="vanity"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("vanityStringLabel")}</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder={t("vanityRemovePlaceholder")}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button
                            type="submit"
                            disabled={isLoading}
                            variant="destructive"
                            className="w-full">
                            {isLoading ? t("vanityRemoving") : t("vanityRemove")}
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
                                <span>
                                    {rich("vanityRemoved", {
                                        name: data.user?.name ?? data.destinyMembershipId,
                                        link: (
                                            <Link
                                                href={`/profile/${data.destinyMembershipId}`}
                                                className="text-hyperlink font-medium underline">
                                                /profile/{data.destinyMembershipId}
                                            </Link>
                                        )
                                    })}
                                </span>
                            </Alert>
                        )}
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}
