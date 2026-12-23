import { DotBlacklisted, DotFail, DotFlawless, DotSuccess, DotTaxi } from "~/lib/profile/constants"
import { safeGetItem, safeSetItem } from "./safeStorage"

export const DOT_KINDS = ["success", "fail", "flawless", "taxi", "blacklisted"] as const
export type DotKind = (typeof DOT_KINDS)[number]

export const THEME_IDS = ["default", "midnight", "forest", "crimson", "mono"] as const
export type ThemeId = (typeof THEME_IDS)[number]

export const THEME_LABELS: Record<ThemeId, string> = {
    default: "RaidHub",
    midnight: "Midnight",
    forest: "Forest",
    crimson: "Crimson",
    mono: "Mono"
}

export type Appearance = {
    dotColors: Partial<Record<DotKind, string>>
    theme: ThemeId
    raidOrder: readonly number[]
}

const STORAGE_KEY = "appearanceSettingsV1"
const THEME_COOKIE = "rh-theme"
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365
const HEX_COLOR = /^#[0-9a-f]{6}$/i

const DEFAULT_DOT_COLORS: Record<DotKind, string> = {
    success: DotSuccess,
    fail: DotFail,
    flawless: DotFlawless,
    taxi: DotTaxi,
    blacklisted: DotBlacklisted
}

export class AppearanceSettings {
    static readonly defaults: Appearance = { dotColors: {}, theme: "default", raidOrder: [] }

    /** Runs in the document head before first paint so a saved theme never flashes the default. */
    static readonly themeBootScript = `try{var m=document.cookie.match(/(?:^|; )${THEME_COOKIE}=([a-z]+)/);if(m)document.documentElement.dataset.theme=m[1]}catch(e){}`

    static defaultDotColor(kind: DotKind): string {
        return DEFAULT_DOT_COLORS[kind]
    }

    /** Paint value for a dot kind: the visitor's override when applied, else the shipped color. */
    static dotPaint(kind: DotKind): string {
        return `var(--dot-${kind}, ${DEFAULT_DOT_COLORS[kind]})`
    }

    static parse(raw: string | null): Appearance {
        if (!raw) return AppearanceSettings.defaults
        let parsed: unknown
        try {
            parsed = JSON.parse(raw)
        } catch {
            return AppearanceSettings.defaults
        }
        if (!parsed || typeof parsed !== "object") return AppearanceSettings.defaults
        const { dotColors, theme, raidOrder } = parsed as Record<string, unknown>

        const colors: Partial<Record<DotKind, string>> = {}
        if (dotColors && typeof dotColors === "object") {
            for (const kind of DOT_KINDS) {
                const value = (dotColors as Record<string, unknown>)[kind]
                if (typeof value === "string" && HEX_COLOR.test(value)) colors[kind] = value
            }
        }
        return {
            dotColors: colors,
            theme: THEME_IDS.find(id => id === theme) ?? "default",
            raidOrder: Array.isArray(raidOrder)
                ? raidOrder.filter((id): id is number => Number.isInteger(id) && id > 0)
                : []
        }
    }

    static read(): Appearance {
        return AppearanceSettings.parse(safeGetItem(STORAGE_KEY))
    }

    static write(settings: Appearance): void {
        safeSetItem(STORAGE_KEY, JSON.stringify(settings))
        try {
            document.cookie = `${THEME_COOKIE}=${settings.theme}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`
        } catch {
            // Cookies disabled: the theme still applies after hydration.
        }
        AppearanceSettings.apply(settings)
    }

    static apply(settings: Appearance, root: HTMLElement = document.documentElement): void {
        for (const kind of DOT_KINDS) {
            const color = settings.dotColors[kind]
            if (color) root.style.setProperty(`--dot-${kind}`, color)
            else root.style.removeProperty(`--dot-${kind}`)
        }
        root.dataset.theme = settings.theme
    }

    static withDotColor(settings: Appearance, kind: DotKind, color: string): Appearance {
        if (!HEX_COLOR.test(color)) return settings
        return { ...settings, dotColors: { ...settings.dotColors, [kind]: color } }
    }

    static withoutDotColor(settings: Appearance, kind: DotKind): Appearance {
        const rest = Object.entries(settings.dotColors).filter(([key]) => key !== kind)
        return { ...settings, dotColors: Object.fromEntries(rest) }
    }

    static withRaidOrder(settings: Appearance, raidOrder: readonly number[]): Appearance {
        return { ...settings, raidOrder }
    }
}
