"use client"

import {
    Badge,
    BadgeCheck,
    CarTaxiFront,
    Database,
    FileWarning,
    Settings,
    UserSearch,
    type LucideProps
} from "lucide-react"
import { usePathname } from "next/navigation"
import Link from "~/components/Link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import admin from "~/messages/en/admin.json"
import { Avatar, AvatarFallback, AvatarImage } from "~/shad/avatar"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem
} from "~/shad/sidebar"

interface AdminRoute {
    nameKey:
        | "navReporting"
        | "navPlayers"
        | "navTaxis"
        | "navBadges"
        | "navVanity"
        | "navQuery"
        | "navCache"
    path: string
    Icon: React.ComponentType<LucideProps>
}
const adminRoutes: AdminRoute[] = [
    {
        nameKey: "navReporting",
        path: "/reporting",
        Icon: FileWarning
    },
    {
        nameKey: "navPlayers",
        path: "/players",
        Icon: UserSearch
    },
    {
        nameKey: "navTaxis",
        path: "/taxis",
        Icon: CarTaxiFront
    },
    {
        nameKey: "navBadges",
        path: "/badges",
        Icon: Badge
    },
    {
        nameKey: "navVanity",
        path: "/vanity",
        Icon: BadgeCheck
    },
    {
        nameKey: "navQuery",
        path: "/query",
        Icon: Database
    },
    {
        nameKey: "navCache",
        path: "/cache",
        Icon: Settings
    }
]

export function AdminSidebar() {
    const { t } = useTranslations("admin", admin)
    const pathname = usePathname()
    const session = useSession()

    const isActive = (path: string) => {
        return pathname.startsWith("/admin" + path)
    }

    return (
        <Sidebar>
            <SidebarHeader className="border-line border-b py-4">
                <Link href="/admin">
                    <span className="px-2 text-lg font-semibold">{t("dashboardTitle")}</span>
                </Link>
            </SidebarHeader>
            <SidebarContent className="px-2 py-4 lg:px-4">
                <SidebarMenu>
                    {adminRoutes.map(route => (
                        <SidebarMenuItem key={route.path}>
                            <SidebarMenuButton asChild isActive={isActive(route.path)}>
                                <Link href={`/admin${route.path}`}>
                                    <route.Icon className="size-4" />
                                    <span className="xl:text-lg">{t(route.nameKey)}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarContent>
            {session.data && (
                <SidebarFooter className="border-line border-t p-4">
                    <div className="flex items-center gap-3">
                        <Avatar className="border-line size-8 border md:size-12">
                            <AvatarImage
                                src={session.data.user.image ?? ""}
                                alt={session.data.user.name ?? ""}
                            />
                            <AvatarFallback className="bg-raise">
                                {session.data.user.name?.charAt(0)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                            <span className="text-sm font-medium">{session.data.user.name}</span>
                            <span className="text-subtle text-xs">{session.data.user.id}</span>
                        </div>
                    </div>
                </SidebarFooter>
            )}
        </Sidebar>
    )
}
