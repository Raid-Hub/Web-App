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
                        "my-1 font-bold tabular-nums",
                        extraLarge ? "text-2xl" : "text-sm whitespace-nowrap"
                    )}>
                    {href ? (
                        <Link href={href} className="text-raidhub">
                            {displayValue}
                        </Link>
                    ) : (
                        displayValue
                    )}
                </p>
            )}
            <p className="text-subtle my-1 text-xs font-semibold tracking-wider whitespace-pre-line uppercase">
                {name}
            </p>
        </div>
    )
}

export default BigNumberStatItem
