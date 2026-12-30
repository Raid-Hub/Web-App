import { type NextRequest } from "next/server"
import { AuthServiceRoutes } from "~/lib/server/auth/service/AuthServiceRoutes"

export const dynamic = "force-dynamic"

export function POST(req: NextRequest) {
    return AuthServiceRoutes.fromEnv().signOut(req)
}
