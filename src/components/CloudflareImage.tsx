"use client"

import Image, { type ImageLoader } from "next/image"
import { useCallback, type ComponentPropsWithoutRef } from "react"
import { cn } from "~/lib/tw"
import { type ImageSize } from "~/services/raidhub/types"
import { useRaidHubManifest } from "./providers/RaidHubManifestManager"

const cloudflareVariants: {
    name: ImageSize
    w: number
    h: number
}[] = [
    { name: "tiny", w: 320, h: 180 },
    {
        name: "small",
        w: 640,
        h: 360
    },
    {
        name: "medium",
        w: 1366,
        h: 768
    },
    {
        name: "large",
        w: 1920,
        h: 1080
    },
    {
        name: "xlarge",
        w: 2560,
        h: 1440
    }
]

export const FallbackSplash = "https://cdn.raidhub.io/content/splash/pantheon/large.jpg"

const CloudflareStaticImages = {
    raidhubCitySplash: {
        path: "splash/raidhub/city",
        variants: {
            tiny: "tiny.avif",
            small: "small.avif",
            medium: "medium.avif",
            large: "large.avif"
        }
    },
    g2gBanner: {
        path: "g2g/banner",
        variants: {
            tiny: "tiny.png",
            small: "small.png",
            medium: "medium.png",
            large: "large.png"
        }
    },
    bungieFoundation: {
        path: "bungieFoundation/banner",
        variants: {
            tiny: "tiny.png",
            small: "small.png",
            medium: "medium.png"
        }
    },
    genericRaidSplash: {
        path: "splash/pantheon",
        variants: {
            tiny: "tiny.jpg",
            small: "small.jpg",
            medium: "medium.jpg",
            large: "large.jpg"
        }
    },
    worldFirstSplash: {
        path: "splash/world-first-belt",
        variants: {
            small: "small.jpg",
            medium: "medium.jpg",
            large: "large.jpg"
        }
    },
    speedrunPanelSplash: {
        path: "splash/speedrun-panel",
        variants: {
            small: "small.jpg",
            medium: "medium.webp"
        }
    }
} as const satisfies Record<
    string,
    { path: string; variants: Partial<Record<(typeof cloudflareVariants)[number]["name"], string>> }
>

export type CloudflareStaticImageId = keyof typeof CloudflareStaticImages

const cloudflareStaticImageLoader: ImageLoader = ({ src: id, width, quality }) => {
    // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
    const minWidth = (width * (quality || 75)) / 100

    const img = CloudflareStaticImages[id as CloudflareStaticImageId]

    const variants = cloudflareVariants.filter(item => item.name in img.variants)
    const variant = (variants.find(item => item.w >= minWidth) ?? variants[variants.length - 1])
        .name

    return `https://cdn.raidhub.io/content/${img.path}/${
        img.variants[variant as keyof typeof img.variants]
    }`
}

type StrippedImageProps = Omit<ComponentPropsWithoutRef<typeof Image>, "alt" | "src" | "loader"> & {
    alt?: string
}

export const CloudflareStaticImage = ({
    cloudflareId,
    alt = "",
    ...props
}: { cloudflareId: CloudflareStaticImageId } & StrippedImageProps) => (
    <Image loader={cloudflareStaticImageLoader} {...props} src={cloudflareId} alt={alt} />
)

const cloudflareIconLoader: ImageLoader = ({ src: path }) => {
    return `https://cdn.raidhub.io/content/${path.startsWith("/") ? path.slice(1) : path}`
}

export const CloudflareIcon = ({
    path,
    alt = "",
    ...props
}: { path: string } & StrippedImageProps) => (
    <Image loader={cloudflareIconLoader} {...props} src={path} alt={alt} />
)

export const CloudflareActivitySplash = ({
    activityId,
    versionId,
    alt,
    ...props
}: { activityId: number; versionId?: number } & StrippedImageProps) => {
    const {
        getImageVariantsForActivity,
        getImageVariantsForVersion,
        getActivityDefinition,
        getVersionString,
        pantheonVersions
    } = useRaidHubManifest()

    const loader = useCallback<ImageLoader>(
        ({ width, quality }) => {
            // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
            const minWidth = (width * (quality || 75)) / 100

            const splashVariants =
                versionId != null && pantheonVersions.includes(versionId)
                    ? getImageVariantsForVersion(versionId)
                    : getImageVariantsForActivity(activityId)
            if (!splashVariants.length) {
                return FallbackSplash
            }

            const availableSizes = new Set(splashVariants.map(c => c.size))

            const variants = cloudflareVariants.filter(item => availableSizes.has(item.name))
            const size = (
                variants.find(item => item.w >= minWidth && availableSizes.has(item.name)) ??
                variants[variants.length - 1]
            ).name
            const content = splashVariants.find(c => c.size === size)!

            return content.url
        },
        [
            activityId,
            versionId,
            pantheonVersions,
            getImageVariantsForActivity,
            getImageVariantsForVersion
        ]
    )

    const activityDefinition = getActivityDefinition(activityId)
    const altText =
        alt ??
        (activityDefinition?.isRaid
            ? activityDefinition.name
            : getVersionString(versionId ?? activityId))

    return (
        <Image
            loader={loader}
            {...props}
            className={cn(props.fill && "object-cover object-[center_30%]", props.className)}
            src="placeholder"
            alt={altText}
        />
    )
}
