import Link from "~/components/Link"
import { cn } from "~/lib/tw"
import { Skeleton } from "~/shad/skeleton"

type BigNumberStatProps = {
    isLoading: boolean
    name: string
    displayValue: string | number
    extraLarge?: boolean
    href?: string
    title?: string
}

const BigNumberStatItem = ({
    isLoading,
    displayValue,
    name,
    extraLarge,
    href,
    title
}: BigNumberStatProps) => {
    return (
        <div className="flex flex-col text-center">
            {isLoading ? (
                <Skeleton className="flex min-h-8 w-full min-w-full bg-[rgb(20_20_20/0.75)]" />
            ) : (
                <p
                    title={title}
                    className={cn(
                        "my-2 font-extrabold tabular-nums",
                        extraLarge ? "text-[1.625rem]" : "text-base whitespace-nowrap"
                    )}>
                    {href ? (
                        <Link href={href} className="text-hyperlink">
                            {displayValue}
                        </Link>
                    ) : (
                        displayValue
                    )}
                </p>
            )}
            <p className="text-subtle my-2 text-xs font-semibold tracking-wider whitespace-pre-line uppercase">
                {name}
            </p>
        </div>
    )
}

export default BigNumberStatItem
