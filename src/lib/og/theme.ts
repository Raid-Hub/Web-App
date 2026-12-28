/** Design tokens for ImageResponse routes, which cannot read CSS variables. Keys are the names in global.css. */
export const OG_THEME = {
    foreground: "#fafafa",
    "muted-foreground": "#b9b9b9",
    subtle: "#8c8c8c",
    raidhub: "#ffc7b4",
    deep: "#0a050d",
    line: "rgb(255 255 255 / 0.09)",
    "site-gradient": "linear-gradient(115deg, #0c0d1a, #100b14, #11090f, #13090b, #150a08)",
    rule: "#2f2832",
    raise: "rgb(255 255 255 / 0.055)",
    "tag-orange": "#bf530a",
    "tag-orange-foreground": "#ffffff",
    "tag-green": "#15803d",
    "tag-grey": "#3f3f46",
    "tag-grey-foreground": "#fafafa",
    "color-status-success": "rgb(57, 195, 131)",
    "color-status-error": "#f3453f",
    "color-status-warning": "rgb(253, 211, 52)",
    "color-status-checkpoint": "#f472b6",
    "color-status-uncertain": "#c084fc"
} as const
