import { type NextRequest } from "next/server"
import { AuthServiceRoutes } from "~/lib/server/auth/service/AuthServiceRoutes"

export const dynamic = "force-dynamic"

export function GET(req: NextRequest) {
    return AuthServiceRoutes.fromEnv().session(req)
}

export function POST(req: NextRequest) {
    return AuthServiceRoutes.fromEnv().session(req)
}
