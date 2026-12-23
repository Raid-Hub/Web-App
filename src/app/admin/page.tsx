import { type Metadata } from "next"
import { AdminHome } from "./AdminHome"

export default async function Page() {
    return <AdminHome />
}

export const metadata: Metadata = {
    title: "Admin Dashboard"
}
