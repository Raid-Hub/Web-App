import Image from "next/image"
import { type CSSProperties } from "react"
import { bungieIconUrl, bungieItemWatermarkUrl } from "~/util/destiny"

export const WeaponIcon = (props: {
    size: number
    sizeMobile?: number
    alt: string
    icon?: string
    iconWatermark?: string
}) => (
    <div
        className="relative h-(--weapon-icon-size) w-(--weapon-icon-size) max-md:h-(--weapon-icon-size-mobile) max-md:w-(--weapon-icon-size-mobile)"
        style={
            {
                "--weapon-icon-size": `${props.size}px`,
                "--weapon-icon-size-mobile": `${props.sizeMobile ?? props.size}px`
            } as CSSProperties
        }>
        <Image src={bungieIconUrl(props.icon)} alt={props.alt} fill unoptimized />
        <Image src={bungieItemWatermarkUrl(props.iconWatermark)} alt="" fill unoptimized />
    </div>
)
