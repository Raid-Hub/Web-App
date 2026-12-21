import { forwardRef, type CSSProperties, type ComponentPropsWithoutRef } from "react"
import { cn } from "~/lib/tw"
import type { AtLeast } from "~/types/generic"

type DeviceSize = "tiny" | "mobile" | "tablet" | "laptop" | "desktop"

type IconColor =
    | "white"
    | "lightGray"
    | "gray"
    | "orange"
    | "success"
    | "error"
    | "twitch"
    | "twitter"
    | "youtube"
    | "bungie"
    | "discord"

export type SVGWrapperProps = Omit<
    {
        sx?: number | Partial<Record<DeviceSize, number>>
        color?: "none" | IconColor
        hoverColor?: IconColor
        absolute?: boolean
        pointer?: boolean
    } & React.SVGProps<SVGSVGElement>,
    "ref"
>

export type SVGComponent = (props: SVGWrapperProps) => JSX.Element

const fillClasses = {
    white: "fill-fg-white",
    lightGray: "fill-icon-light-gray",
    gray: "fill-icon-gray",
    orange: "fill-[rgb(255,100,57)]",
    success: "fill-status-success",
    error: "fill-[rgb(245,103,98)]",
    twitch: "fill-social-twitch",
    twitter: "fill-social-twitter",
    youtube: "fill-social-youtube",
    bungie: "fill-social-bungie",
    discord: "fill-social-discord"
} as const satisfies Record<IconColor, string>

const hoverFillClasses = {
    white: "[&:hover:not([aria-disabled=true])]:fill-fg-white",
    lightGray: "[&:hover:not([aria-disabled=true])]:fill-icon-light-gray",
    gray: "[&:hover:not([aria-disabled=true])]:fill-icon-gray",
    orange: "[&:hover:not([aria-disabled=true])]:fill-[rgb(255,100,57)]",
    success: "[&:hover:not([aria-disabled=true])]:fill-status-success",
    error: "[&:hover:not([aria-disabled=true])]:fill-[rgb(245,103,98)]",
    twitch: "[&:hover:not([aria-disabled=true])]:fill-social-twitch",
    twitter: "[&:hover:not([aria-disabled=true])]:fill-social-twitter",
    youtube: "[&:hover:not([aria-disabled=true])]:fill-social-youtube",
    bungie: "[&:hover:not([aria-disabled=true])]:fill-social-bungie",
    discord: "[&:hover:not([aria-disabled=true])]:fill-social-discord"
} as const satisfies Record<IconColor, string>

const deviceWidthClasses = {
    tiny: "max-[340px]:w-(--svg-sx-tiny)",
    mobile: "max-md:w-(--svg-sx-mobile)",
    tablet: "max-lg:w-(--svg-sx-tablet)",
    laptop: "max-[2560px]:w-(--svg-sx-laptop)",
    desktop: "max-[9999px]:w-(--svg-sx-desktop)"
} as const satisfies Record<DeviceSize, string>

export const SVG = forwardRef<SVGSVGElement, AtLeast<SVGWrapperProps, "viewBox">>(
    (
        {
            sx,
            color = "white",
            hoverColor,
            children,
            absolute,
            pointer,
            className,
            style,
            ...restOfProps
        },
        ref
    ) => {
        const deviceSizes = typeof sx === "object" ? (Object.keys(sx) as DeviceSize[]) : []
        const sxStyle: CSSProperties =
            typeof sx === "number"
                ? { width: sx }
                : Object.fromEntries(deviceSizes.map(d => [`--svg-sx-${d}`, `${sx?.[d]}px`]))

        return (
            <svg
                ref={ref}
                width={typeof sx === "number" ? sx : undefined}
                xmlns="http://www.w3.org/2000/svg"
                className={cn(
                    className,
                    "aspect-square",
                    pointer && "cursor-pointer",
                    absolute && "absolute",
                    deviceSizes.map(d => deviceWidthClasses[d]),
                    color !== "none" && fillClasses[color],
                    hoverColor && hoverFillClasses[hoverColor]
                )}
                style={{ ...sxStyle, ...style }}
                {...restOfProps}>
                {children}
            </svg>
        )
    }
)

SVG.displayName = "SVG"

export type SVGProps = Omit<ComponentPropsWithoutRef<"svg">, "viewBox">
