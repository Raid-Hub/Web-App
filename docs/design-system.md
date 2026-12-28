# RaidHub design system

## Why this exists

Before this system the stylesheet carried two color systems side by side, the legacy `fg-`, `surface-`, `line-` and `brand-` tokens and the shadcn tokens, and pages styled their own tables, tabs and titles. This document describes the single replacement: one set of color tokens in `src/app/global.css`, one set of components in `src/components/ui`, and the rules for using them. The components are imported through the `~/shad/*` alias, which maps to `src/components/ui/*`.

## Principles

Being able to screenshot the website is a core part of the design. The visual gate in `CLAUDE.md` compares the same routes on main and on the branch at 1440px and 390px, and a design that cannot be compared that way cannot be reviewed. Every page has to meet the following.

- It renders its final state with no click, hover or scroll needed to reveal content.
- Nothing floats over the content on first paint. Modals, popups and toasts that open on load hide the page behind them in every screenshot.
- Loading settles into the same layout it will keep. Skeletons match the loaded structure, so the page does not jump when data arrives, and nothing in the main content loops an animation.
- It lays out the same way every time at both widths, and it never scrolls sideways at 390px. Wide tables scroll inside their own container.
- It can be shown with real data. A screenshot of empty tables proves nothing about the design, so the local environment has to be loaded with real data before a UI change is reviewed. See "Getting real data locally" below.

### Getting real data locally

The scripts live in the sibling `infra` repo (`infra/local-environments/README.md` explains them). They write only to an isolated Postgres on port 5433, so API tests that wipe the shared database on port 5432 cannot empty it.

1. `infra/local-environments/backend.sh` starts the database stack and the API on port 8100 and writes `Web-App/.env.local`.
2. `infra/local-environments/data.sh` loads a player's most recent real raid instances from Bungie, along with their teammates, and refreshes the leaderboard views. Set `RAIDHUB_LOCAL_BUNGIE_NAME` to a Bungie name and `RAIDHUB_LOCAL_INSTANCES` to how many raids to load; 60 is enough to fill the individual leaderboards.
3. Clans come from a separate crawl. In `Services`, build `go build -o bin/leaderboard-clan-crawl ./tools/leaderboard-clan-crawl`, source `Services/.env` with `POSTGRES_PORT=5433` and a Bungie API key in the environment, and run `./bin/leaderboard-clan-crawl` with no flags.
4. Weapon meta only shows the last 7 days. Load a player who raided this week with `data.sh`; a player whose last raid was older leaves the page empty.

### Density

The layout is dense. Things are relatively square-ish, spacing is tight, and there is no wasted space. Content is arranged in compact blocks that fill the width, not in long thin strips with empty space around them. RaidHub is a stats tool people scan, so the default is more information per screen.

- Content fills its container. A table or list never hugs one side and leaves the rest of the row empty; columns divide the available width equally, and a page with several tables or cards lays them out in a grid.
- Cards in a grid size to their own content. They do not stretch to the height of the tallest neighbor and leave empty panels; use `items-start`, or pack cards into columns.
- Pages use the width they have. `PageWrapper` gives a fixed gutter (16px on phones, 24px from `sm` up) and a generous maximum width, not a percentage of the viewport that gives away the sides on wide screens.
- Spacing comes from one scale: 4, 8, 12, 16, 24 and 32px (Tailwind `1`, `2`, `3`, `4`, `6`, `8`). Between a page header and its first bar or table there are 24px, and between major sections there are 32px. Do not stack extra margins on top.
- Rows are as tall as their content needs: `py-2` for table and list rows. Add height only when the row holds an icon or image that needs it.
- An empty state takes one row and says why it is empty. It does not reserve the space the data would have had.

## Rules

- Corners are square by default except avatars and round icons. The radius tokens (`--radius-xs` through `--radius-xl`) scale from `--radius`, which is zero until the visitor turns on "Rounded corners" in the Appearance dialog. Give every new bordered or filled box a radius class (`rounded-lg` for cards and dialogs, `rounded-md` for controls and boxes, `rounded-sm` for chips and list items) so it follows that setting, and clip art that touches a corner.
- No pills or stat tiles. Status words are plain colored text, with one exception: the solid `Badge` tags described under "Badge (solid tags)", which exist because a filled tag reads at a glance on the PGCR page, where a row can carry a placement, a feat count, an MVP mark and a first-clear mark at once. They are the only element with a fixed radius (6px, `rounded-tag`); every other corner follows the visitor's setting.
- The brand accent (`raidhub`, peach `#ffc7b4`) is the one accent color and it is for text only: links, stat values, the wordmark, and highlighted or important labels. It is never a fill, border, underline or ring. Active tabs, the filled `default` `Button`, a checked `Checkbox`, focus rings and selection use `foreground` (near white) instead. `hyperlink` is an alias of `raidhub`, not a second color. Row hover is the neutral `hover:bg-raise`. Use the token, never raw hex or arbitrary values.
- Numbers use tabular figures (`tabular-nums`).
- Colors come from tokens. Never write a hex or rgb value, never use the raw gray palette (`gray-*`, `zinc-*`, `neutral-*`), and never use arbitrary pixel text sizes such as `text-[13px]`.

## Tokens

All values are copied from `:root` in `src/app/global.css`. Each is registered in `@theme inline`, so it is available as a Tailwind color (`bg-panel`, `text-subtle`, `border-line`).

| Token               | Value                     | Use                                                             |
| ------------------- | ------------------------- | --------------------------------------------------------------- |
| `background`        | `#0b0b0b`                 | Page background, input background                               |
| `panel`             | `#141414`                 | Panels and cards (`card` and `popover` use the same value)      |
| `raise`             | `#1b1b1b`                 | Raised surfaces: secondary button, info alert                   |
| `line`              | `rgb(255 255 255 / 0.09)` | Hairlines under rows, card borders, tab-list rule               |
| `line-strong`       | `rgb(255 255 255 / 0.16)` | Rule under table headers, outline button border                 |
| `foreground`        | `#fafafa`                 | Primary text                                                    |
| `muted-foreground`  | `#b9b9b9`                 | Secondary text, descriptions                                    |
| `subtle`            | `#8c8c8c`                 | Tertiary text: column headers, labels, inactive tabs            |
| `raidhub`           | `#ffc7b4`                 | Brand accent (peach), text only                                 |
| `hyperlink`         | `var(--raidhub)`          | Alias of `raidhub` for link text                                |
| `destructive`       | `#f3453f`                 | Destructive actions and invalid-field borders                   |
| `ring`              | `rgb(255 255 255 / 0.45)` | Focus ring                                                      |
| `border`            | `rgb(255 255 255 / 0.09)` | Default border color applied to every element by the base layer |
| `input`             | `rgb(255 255 255 / 0.16)` | Form control borders                                            |
| `accent`            | `#242424`                 | Hover and focus background for menu and select items            |
| `muted`             | `#1b1b1b`                 | Selected table row background                                   |
| `deep`              | `#09090b`                 | Fill of the `ledger` card, deeper than `panel`                  |
| `rule`              | `#27272a`                 | Solid divider lines inside a `ledger` card                      |
| `tag-orange`        | `#bf530a`                 | Solid tag fill, text `#ffffff`                                  |
| `tag-yellow`        | `#f0b100`                 | Solid tag fill, text `#111111`                                  |
| `tag-green`         | `#15803d`                 | Solid tag fill, text `#ffffff`                                  |
| `tag-grey`          | `#3f3f46`                 | Solid tag fill, text `#fafafa`                                  |
| `status-checkpoint` | `#f472b6`                 | Checkpoint marker on the PGCR header                            |
| `status-uncertain`  | `#c084fc`                 | Possible-checkpoint marker on the PGCR header                   |

The type scale has four sizes:

- 12px uppercase tracked, for labels and column headers: `text-xs font-semibold tracking-wider uppercase`
- 14px, for rows and body text: `text-sm`
- 18px, for section titles: `text-lg font-semibold`
- 24px, for page titles: `text-2xl font-bold`

## Components

### Button

Use `Button` for every clickable action. Variants: `default` (filled `foreground`, dark text), `destructive` (red outline), `constructive` (filled green), `outline`, `secondary`, `ghost` and `link`. Sizes: `default`, `sm`, `lg` and `icon`. Pass `asChild` to render a link with button styling.

```tsx
import Link from "next/link"
import { Button } from "~/shad/button"
;<Button variant="outline" size="sm" asChild>
    <Link href="/clans">All clans</Link>
</Button>
```

Do not hand-style a `<button>` or add `rounded-*` or a fill color through `className`; pick the variant that matches.

### Input, Textarea, Select, Checkbox

These share one style: `input` token border, `background` fill, and a 1px `foreground` ring on focus. Set `aria-invalid` to switch the border to `destructive`. `Select` is the Radix select, so it is subject to the ESLint rule that keeps Radix select and tooltip out of profile and PGCR routes; there, use a native `<select>`.

```tsx
import { Checkbox } from "~/shad/checkbox"
import { Input } from "~/shad/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shad/select"
import { Textarea } from "~/shad/textarea"

<Input placeholder="Search" />
<Textarea placeholder="Notes" />
<Checkbox id="hidden" />
<Select defaultValue="kills">
    <SelectTrigger size="sm">
        <SelectValue />
    </SelectTrigger>
    <SelectContent>
        <SelectItem value="kills">Kills</SelectItem>
        <SelectItem value="usage">Usage</SelectItem>
    </SelectContent>
</Select>
```

Do not restyle a control with its own border or fill; the shared style is what keeps forms consistent.

### Tabs

Use `Tabs` for in-page switching of content that is already on the page. The active trigger gets a 2px `foreground` underline and `foreground` text; inactive triggers are `subtle`. The list is a hairline rule with 24px gaps.

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/shad/tabs"
;<Tabs defaultValue="overview">
    <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="members">Members</TabsTrigger>
    </TabsList>
    <TabsContent value="overview">...</TabsContent>
    <TabsContent value="members">...</TabsContent>
</Tabs>
```

Do not give `TabsTrigger` a background, border or radius to make it look like a button or pill. For navigation between routes, use the link pattern in `AnalyticsNav` (see "Building a page").

### Table

Use `Table` for any tabular data. It renders an open ledger: a `line-strong` rule under the header, a `line` hairline under each row, no row background, and a neutral `raise` fill on hover. Header cells are 12px uppercase `subtle`; body cells are 14px.

Pass `numeric` to `TableHead` and `TableCell` on number columns. It right-aligns the cell and applies `tabular-nums`. Set it on the header and the cells of the same column so they stay aligned.

```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/shad/table"
;<Table>
    <TableHeader>
        <TableRow>
            <TableHead>Weapon</TableHead>
            <TableHead numeric>Kills</TableHead>
        </TableRow>
    </TableHeader>
    <TableBody>
        <TableRow>
            <TableCell>Ace of Spades</TableCell>
            <TableCell numeric>12,408</TableCell>
        </TableRow>
    </TableBody>
</Table>
```

Do not override row borders or header color with `border-white/10` or `text-white/60`; the defaults already come from the tokens.

### Badge (solid tags)

`Badge` has four solid variants for tags: `orange`, `yellow`, `green` and `grey`. They are 12px bold, `px-2 py-0.5`, with a 6px radius. Pick the variant by meaning, not by taste: `orange` for race placements and challenge tags (Max Feats, Gauntlet Race #N, Solo, Flawless), `yellow` for MVP, `green` for First Clear, and `grey` for neutral facts (player count, DNF, version name). The fill and text pair is fixed per variant so the text always passes WCAG AA (4.5:1 for normal text). The ratios are checked by `src/components/ui/badge.test.ts`, which reads the tokens from `global.css`.

| Variant  | Fill      | Text      | Contrast |
| -------- | --------- | --------- | -------- |
| `orange` | `#bf530a` | `#ffffff` | 4.71:1   |
| `yellow` | `#f0b100` | `#111111` | 9.89:1   |
| `green`  | `#15803d` | `#ffffff` | 5.02:1   |
| `grey`   | `#3f3f46` | `#fafafa` | 10.01:1  |

White text does not work on the yellow (1.91:1) or green (1.78:1) fills, and the brighter orange `#f0802f` gives white only 2.68:1, which is why the orange fill is the darker `#bf530a`. The older `default`, `secondary`, `destructive` and `outline` variants are unchanged and unused by the PGCR page.

```tsx
import { Badge } from "~/shad/badge"
;<Badge variant="orange">Gauntlet Race #3</Badge>
```

Do not add a fill or text color through `className`; add a variant and a token pair instead.

### Card

`Card` is a bordered panel (`card` fill, `line` border). `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent` and `CardFooter` lay out a plain card. The raid card pattern adds an art header and linked rows:

- `Card` takes `variant="ledger"` for the dense stats card: `deep` fill, `rule` borders, and `divide-y` so each direct child block is separated by a thin divider line. Blocks inside a ledger card carry no headings of their own and no spacing between them; only small column and slot labels are allowed. Use it for one continuous card, never one card per block.
- `CardArt` is a 112px (`h-28`) header with a dark gradient scrim over its children, which is where the image goes. `size="tall"` makes it 160px for a page-level header, and `scrim="side"` darkens from the left so text on the left stays readable.
- `CardBanner` is a row that carries art behind its content: pass `image` (a URL) and the art shows at 22% opacity under a left-to-right dark gradient; `faded` drops it to 5% grayscale for a de-emphasized row. It sets no height or columns, so the caller supplies `h-16` and a grid. The PGCR player rows use it.
- `CardArtCaption` sits at the bottom of the art. It takes `title` (required) and an optional `label`, rendered as a small uppercase line above the title.
- `CardRows` wraps a list of `CardRow` links separated by hairlines.
- `CardRow` is an anchor with a trailing chevron. `accent` makes its text the brand accent; `asChild` lets it wrap a Next.js `Link`.

```tsx
import Image from "next/image"
import Link from "next/link"
import { Card, CardArt, CardArtCaption, CardRow, CardRows } from "~/shad/card"
;<Card>
    <CardArt>
        <Image src={artUrl} alt="" fill className="object-cover" />
        <CardArtCaption label="Dec 21" title="Salvation's Edge" />
    </CardArt>
    <CardRows>
        <CardRow asChild accent>
            <Link href="/leaderboards">Leaderboards</Link>
        </CardRow>
        <CardRow asChild>
            <Link href="/clans">Clans</Link>
        </CardRow>
    </CardRows>
</Card>
```

Do not pass your own `rounded-*`, `shadow-*` or `border-*` colors to `Card`; no caller passes them any more.

### Alert

Use `Alert` for site and inline notices. It is a tinted bar with 14px text and `role="alert"`. Variants: `info` (default, `raise` fill with a `line-strong` border), `warn` (warning tint) and `alert` (error tint).

```tsx
import { Alert } from "~/shad/alert"
;<Alert variant="warn">Bungie services are in maintenance.</Alert>
```

Do not fill a notice with a solid status color such as `bg-status-info`; use a variant.

### PageHeader

Every route starts with `PageHeader`. Props: `title` (required), `label` (small uppercase line above the title), `description` (muted line below it), `actions` (right-aligned content, such as a `Button`) and `size`. It renders the single `h1` of the page at 24px bold. `size="hero"` is for a header laid over art: the title is 36px from `md` up (24px on phones) and the label is a plain 14px line, as on the PGCR page.

```tsx
import { Button } from "~/shad/button"
import { PageHeader } from "~/shad/page-header"
;<PageHeader
    label="Analytics"
    title="Weekly Weapon Meta"
    description="Dec 14, 2026 - Dec 21, 2026"
    actions={<Button size="sm">Share</Button>}
/>
```

Do not write a page title as a bare `h1` or `h2` with its own size classes.

## PGCR page

The PGCR page is one `ledger` card on the `pgcr-backdrop` background, which is the navy-to-warm gradient defined in `global.css` and applied only by `src/app/pgcr/layout.tsx`; every other route keeps the flat `background`. Inside the card, top to bottom and separated only by divider lines: a tall art header with the date, the title, status icons and tags; the player rows (64px, `CardBanner`); a seven-column team stat strip with the leader of each stat and the MVP banner; and the weapons in three columns (Kinetic, Energy, Power). The status icons are circles filled with a 30% tint of their color.

## Building a page

A page is a `PageWrapper`, then a `PageHeader`, then tabs or a nav if the section has them, then the content. The reference is the analytics section.

- `src/app/analytics/layout.tsx` supplies `PageWrapper` and `AnalyticsNav` for every analytics route, so a page inside it renders only the header and content.
- `src/app/analytics/AnalyticsNav.tsx` is the pattern for route-level navigation: a hairline-bottomed `nav` of `Link`s, where the link whose `href` equals the pathname gets `border-raidhub text-foreground`. It uses the same classes as `TabsTrigger` so route nav and in-page tabs look identical.
- `src/app/analytics/weapon-meta/page.tsx` renders `PageHeader` with a label, title and date-range description, then a control row, then the tables.

```tsx
import { PageWrapper } from "~/components/PageWrapper"
import { PageHeader } from "~/shad/page-header"

export default function Page() {
    return (
        <PageWrapper>
            <PageHeader label="Section" title="Page title" description="One line of context." />
            {/* tabs or nav, then content */}
        </PageWrapper>
    )
}
```

## Known exceptions awaiting migration

- On weapon meta, the ledger header text sits 12px right of the section headings because of cell padding (`px-3`).

## Verifying a UI change

The "Verifying a change" section of `CLAUDE.md` is the authority. A styling change needs the visual gate: load the real site on main and on the branch, screenshot the same routes at 1440px and 390px, compare them, and check the console for hydration and runtime errors. Mocks or stubs of the API are not allowed; if the real data is unavailable, the PR stays in draft with "not verified: <blocker>".
