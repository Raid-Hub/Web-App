import { CarTaxiFront } from "lucide-react"
import { Badge } from "~/shad/badge"

/** True only when the API marked the player as an approved taxi. Missing counts as false. */
export function isTaxiMark(isTaxi?: boolean | null): boolean {
    return isTaxi === true
}

export function TaxiIcon({ className }: { className?: string }) {
    return <CarTaxiFront className={className} />
}

export function TaxiBadge({ isTaxi, label }: { isTaxi?: boolean | null; label: string }) {
    if (!isTaxiMark(isTaxi)) return null

    return (
        <Badge variant="yellow" className="tracking-wider uppercase">
            <TaxiIcon />
            {label}
        </Badge>
    )
}
