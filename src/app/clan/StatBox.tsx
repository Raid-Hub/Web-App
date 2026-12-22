export const StatBox = ({
    label,
    primaryValue,
    secondaryValue,
    aggLabel,
    rank
}: {
    label: string
    primaryValue: string
    secondaryValue?: string
    aggLabel: string
    rank?: number
}) => {
    return (
        <div className="flex max-w-48 flex-col justify-between gap-2 border border-[rgba(255,255,255,0.281)] bg-[rgba(32,32,32,0.281)] px-4 py-2 text-center">
            <h4 className="m-0 text-balance uppercase">{label}</h4>
            <div>
                <div className="text-fg-primary text-[1.25rem]">
                    <span>{primaryValue}</span>
                </div>
                {rank != null && <div className="text-fg-primary text-[0.9em]">Rank #{rank}</div>}
                <div className="text-fg-secondary text-[0.8em] italic">
                    {secondaryValue ? (
                        <>
                            <span>{aggLabel}</span>: <span>{secondaryValue}</span>
                        </>
                    ) : (
                        <span>{aggLabel}</span>
                    )}
                </div>
            </div>
        </div>
    )
}
