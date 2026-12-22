import Link from "next/link"
import { PageWrapper } from "~/components/PageWrapper"
import { Button } from "~/shad/button"
import { PageHeader } from "~/shad/page-header"

export default function NotFound() {
    return (
        <PageWrapper>
            <PageHeader
                label="404"
                title="Not found"
                description="This page does not exist or has moved."
                actions={
                    <Button variant="outline" size="sm" asChild>
                        <Link href="/">Home</Link>
                    </Button>
                }
            />
        </PageWrapper>
    )
}
