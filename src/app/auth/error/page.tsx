import Link from "next/link"
import { PageWrapper } from "~/components/PageWrapper"
import { Button } from "~/shad/button"
import { PageHeader } from "~/shad/page-header"

export default function Page() {
    return (
        <PageWrapper>
            <PageHeader
                label="Account"
                title="Something went wrong"
                description="There was an error logging you in. Please try again later."
                actions={
                    <Button variant="outline" size="sm" asChild>
                        <Link href="/auth/login">Back to log in</Link>
                    </Button>
                }
            />
        </PageWrapper>
    )
}
