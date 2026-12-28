import { type DestinyManifestLanguage } from "bungie-net-core/manifest"
import { SiteLanguages, type TranslatedSiteLanguage } from "~/lib/i18n/siteLanguages"
import { DotBlacklisted, DotFail, DotFlawless, DotSuccess, DotTaxi } from "~/lib/profile/constants"
import { PbGoals, type GoalFireteamSize, type GoalTier } from "~/lib/profile/pbGoals"
import { safeGetItem, safeSetItem } from "./safeStorage"

export const DOT_KINDS = ["success", "fail", "flawless", "taxi", "blacklisted"] as const
export type DotKind = (typeof DOT_KINDS)[number]

export const THEME_IDS = ["default", "midnight", "forest", "crimson", "mono"] as const
export type ThemeId = (typeof THEME_IDS)[number]

export const MANIFEST_LANGUAGES = [
    "en",
    "fr",
    "de",
    "es",
    "es-mx",
    "it",
    "ja",
    "ko",
    "pl",
    "pt-br",
    "ru",
    "zh-chs",
    "zh-cht"
] as const satisfies DestinyManifestLanguage[]

export const MANIFEST_LANGUAGE_LABELS: Record<(typeof MANIFEST_LANGUAGES)[number], string> = {
    en: "English",
    fr: "Français",
    de: "Deutsch",
    es: "Español",
    "es-mx": "Español (México)",
    it: "Italiano",
    ja: "日本語",
    ko: "한국어",
    pl: "Polski",
    "pt-br": "Português (Brasil)",
    ru: "Русский",
    "zh-chs": "简体中文",
    "zh-cht": "繁體中文"
}

export type Appearance = {
    dotColors: Partial<Record<DotKind, string>>
    theme: ThemeId
    raidOrder: readonly number[]
    /** null follows the browser's language. */
    manifestLanguage: (typeof MANIFEST_LANGUAGES)[number] | null
    /** Language of the site's own text; null is English. Independent of manifestLanguage. */
    siteLanguage: TranslatedSiteLanguage | null
    roundedCorners: boolean
    /** Classic tab shows one condensed card per raid instead of the full cards. */
    profileCompact: boolean
    /** Profile pages use nearly the whole viewport width instead of the centered column. */
    profileFullWidth: boolean
    /** Target clear times in seconds, keyed by PbGoals.key(raidId, tier, fireteam size). */
    pbGoals: Readonly<Record<string, number>>
}

export const APPEARANCE_CHANGED_EVENT = "raidhub:appearance-changed"

const STORAGE_KEY = "appearanceSettingsV1"
const THEME_COOKIE = "rh-theme"
const CORNERS_COOKIE = "rh-corners"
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
    static readonly defaults: Appearance = {
        dotColors: {},
        theme: "default",
        manifestLanguage: null,
        siteLanguage: null,
        raidOrder: [],
        roundedCorners: false,
        profileCompact: false,
        profileFullWidth: false,
        pbGoals: {}
    }

    /** Runs in the document head before first paint so a saved theme or corner style never flashes the default. */
    static readonly bootScript = `try{var c=document.cookie,d=document.documentElement.dataset,m=c.match(/(?:^|; )${THEME_COOKIE}=([a-z]+)/);if(m)d.theme=m[1];if(/(?:^|; )${CORNERS_COOKIE}=rounded/.test(c))d.corners="rounded"}catch(e){}`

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
        const {
            dotColors,
            theme,
            manifestLanguage,
            siteLanguage,
            raidOrder,
            roundedCorners,
            profileCompact,
            profileFullWidth,
            pbGoals
        } = parsed as Record<string, unknown>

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
            manifestLanguage: MANIFEST_LANGUAGES.find(id => id === manifestLanguage) ?? null,
            siteLanguage: SiteLanguages.parse(siteLanguage),
            raidOrder: Array.isArray(raidOrder)
                ? raidOrder.filter((id): id is number => Number.isInteger(id) && id > 0)
                : [],
            roundedCorners: roundedCorners === true,
            profileCompact: profileCompact === true,
            profileFullWidth: profileFullWidth === true,
            pbGoals: PbGoals.parse(pbGoals)
        }
    }

    static read(): Appearance {
        return AppearanceSettings.parse(safeGetItem(STORAGE_KEY))
    }

    static write(settings: Appearance): void {
        safeSetItem(STORAGE_KEY, JSON.stringify(settings))
        const corners = settings.roundedCorners ? "rounded" : "square"
        const cookieAttributes = `path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`
        try {
            document.cookie = `${THEME_COOKIE}=${settings.theme}; ${cookieAttributes}`
            document.cookie = `${CORNERS_COOKIE}=${corners}; ${cookieAttributes}`
        } catch {
            // Cookies disabled: the theme and corners still apply after hydration.
        }
        AppearanceSettings.apply(settings)
        window.dispatchEvent(new Event(APPEARANCE_CHANGED_EVENT))
    }

    static apply(settings: Appearance, root: HTMLElement = document.documentElement): void {
        for (const kind of DOT_KINDS) {
            const color = settings.dotColors[kind]
            if (color) root.style.setProperty(`--dot-${kind}`, color)
            else root.style.removeProperty(`--dot-${kind}`)
        }
        root.dataset.theme = settings.theme
        if (settings.roundedCorners) root.dataset.corners = "rounded"
        else delete root.dataset.corners
        if (settings.profileFullWidth) root.dataset.profileWidth = "full"
        else delete root.dataset.profileWidth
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

    static withPbGoal(
        settings: Appearance,
        raidId: number,
        tier: GoalTier,
        size: GoalFireteamSize,
        seconds: number
    ): Appearance {
        const pbGoals = PbGoals.parse({
            ...settings.pbGoals,
            [PbGoals.key(raidId, tier, size)]: seconds
        })
        return { ...settings, pbGoals }
    }

    static withoutPbGoal(
        settings: Appearance,
        raidId: number,
        tier: GoalTier,
        size: GoalFireteamSize
    ): Appearance {
        const key = PbGoals.key(raidId, tier, size)
        const rest = Object.entries(settings.pbGoals).filter(([existing]) => existing !== key)
        return { ...settings, pbGoals: Object.fromEntries(rest) }
    }
}
