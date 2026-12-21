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
                <Skeleton className="flex h-full min-h-8 w-full min-w-full rounded-[5px] bg-[rgb(20_20_20/0.75)]" />
            ) : (
                <p
                    className={cn(
                        "my-[0.5em] font-extrabold",
                        extraLarge ? "text-[1.625rem]" : "whitespace-nowrap"
                    )}>
                    {href ? (
                        <Link href={href} className="text-[#ffc7b4]">
                            {displayValue}
                        </Link>
                    ) : (
                        displayValue
                    )}
                </p>
            )}
            <p className="my-[0.5em] text-[12px] text-[rgb(100,100,100)] uppercase">{name}</p>
        </div>
    )
}

export default BigNumberStatItem
