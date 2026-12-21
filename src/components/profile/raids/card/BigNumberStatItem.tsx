import Link from "next/link"
import { Loading } from "~/components/Loading"
import { cn } from "~/lib/tw"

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
                <Loading
                    $alpha={0.75}
                    style={{
                        minHeight: "2rem",
                        minWidth: "100%",
                        display: "flex"
                    }}
                />
            ) : (
                <p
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
