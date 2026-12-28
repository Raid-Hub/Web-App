import Link from "next/link"
import { cn } from "~/lib/tw"
import { Skeleton } from "~/shad/skeleton"

type BigNumberStatProps = {
    isLoading: boolean
    name: string
    displayValue: string | number
    extraLarge?: boolean
    href?: string
}

const BigNumberStatItem = ({
    isLoading,
    displayValue,
    name,
    extraLarge,
    href
}: BigNumberStatProps) => {
    return (
        <div className="flex flex-col text-center">
            {isLoading ? (
                <Skeleton className="flex min-h-8 w-full min-w-full bg-[rgb(20_20_20/0.75)]" />
            ) : (
                <p
                    className={cn(
                        "font-bold tabular-nums",
                        extraLarge ? "text-3xl" : "text-sm whitespace-nowrap"
                    )}>
                    {href ? (
                        <Link href={href} className="underline-offset-4 hover:underline">
                            {displayValue}
                        </Link>
                    ) : (
                        displayValue
                    )}
                </p>
            )}
            <p className="text-subtle mt-1.5 text-[0.6875rem] tracking-wider whitespace-pre-line uppercase">
                {name}
            </p>
        </div>
    )
}

export default BigNumberStatItem
