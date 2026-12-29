"use client"

import { MoreVertical, UserSearch } from "lucide-react"
import Link from "~/components/Link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { cn } from "~/lib/tw"
import profileHeader from "~/messages/en/profile-header.json"
import { Button } from "~/shad/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "~/shad/dropdown-menu"

export const ProfileAdminMenu = ({
    destinyMembershipId,
    className
}: {
    destinyMembershipId: string
    className?: string
}) => {
    const { t } = useTranslations("profile-header", profileHeader)

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="icon"
                    className={cn("bg-background hover:bg-raise", className)}
                    aria-label={t("admin.menu")}>
                    <MoreVertical className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href={`/admin/players/${destinyMembershipId}`}>
                        <UserSearch className="mr-2 h-4 w-4" />
                        <span>{t("admin.standing")}</span>
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
