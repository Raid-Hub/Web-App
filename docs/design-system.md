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

- Corners are square everywhere except avatars and round icons. The radius tokens (`--radius-xs` through `--radius-xl`) are zero, so `rounded-sm`, `rounded-md`, `rounded-lg` and `rounded-xl` render square.
- No pills, badges or stat tiles.
- Orange (`raidhub`) appears in three places only: as text, as the active-tab underline, and as the 5% row-hover tint (`hover:bg-raidhub/5`). It is never a background behind a label. The only filled orange controls are the `default` `Button` variant and a checked `Checkbox`.
- Numbers use tabular figures (`tabular-nums`).
- Colors come from tokens. Never write a hex or rgb value, never use the raw gray palette (`gray-*`, `zinc-*`, `neutral-*`), and never use arbitrary pixel text sizes such as `text-[13px]`.

## Tokens

All values are copied from `:root` in `src/app/global.css`. Each is registered in `@theme inline`, so it is available as a Tailwind color (`bg-panel`, `text-subtle`, `border-line`).

| Token              | Value                       | Use                                                           |
| ------------------ | --------------------------- | ------------------------------------------------------------- |
| `background`       | `#0b0b0b`                   | Page background, input background                             |
| `panel`            | `#141414`                   | Panels and cards (`card` and `popover` use the same value)    |
| `raise`            | `#1b1b1b`                   | Raised surfaces: secondary button, info alert                 |
| `line`             | `rgb(255 255 255 / 0.09)`   | Hairlines under rows, card borders, tab-list rule             |
| `line-strong`      | `rgb(255 255 255 / 0.16)`   | Rule under table headers, outline button border               |
| `foreground`       | `#fafafa`                   | Primary text                                                  |
| `muted-foreground` | `#b9b9b9`                   | Secondary text, descriptions                                  |
| `subtle`           | `#8c8c8c`                   | Tertiary text: column headers, labels, inactive tabs          |
| `raidhub`          | `#f0802f`                   | Brand orange, see Rules for where it may appear               |
| `destructive`      | `#f3453f`                   | Destructive actions and invalid-field borders                 |
| `ring`             | `rgb(240 128 47 / 0.55)`    | Focus ring                                                    |
| `border`           | `rgb(255 255 255 / 0.09)`   | Default border color applied to every element by the base layer |
| `input`            | `rgb(255 255 255 / 0.16)`   | Form control borders                                          |
| `accent`           | `#242424`                   | Hover and focus background for menu and select items          |
| `muted`            | `#1b1b1b`                   | Selected table row background                                 |

The type scale has four sizes:

- 12px uppercase tracked, for labels and column headers: `text-xs font-semibold tracking-wider uppercase`
- 14px, for rows and body text: `text-sm`
- 18px, for section titles: `text-lg font-semibold`
- 24px, for page titles: `text-2xl font-bold`

## Components

### Button

Use `Button` for every clickable action. Variants: `default` (filled orange, black text), `destructive` (red outline), `constructive` (filled green), `outline`, `secondary`, `ghost` and `link`. Sizes: `default`, `sm`, `lg` and `icon`. Pass `asChild` to render a link with button styling.

```tsx
import Link from "next/link"
import { Button } from "~/shad/button"

<Button variant="outline" size="sm" asChild>
    <Link href="/clans">All clans</Link>
</Button>
```

Do not hand-style a `<button>` or add `rounded-*` or a fill color through `className`; pick the variant that matches.

### Input, Textarea, Select, Checkbox

These share one square style: `input` token border, `background` fill, and a 1px orange-tinted ring on focus. Set `aria-invalid` to switch the border to `destructive`. `Select` is the Radix select, so it is subject to the ESLint rule that keeps Radix select and tooltip out of profile and PGCR routes; there, use a native `<select>`.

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

Use `Tabs` for in-page switching of content that is already on the page. The active trigger gets a 2px orange underline and `foreground` text; inactive triggers are `subtle`. The list is a hairline rule with 24px gaps.

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/shad/tabs"

<Tabs defaultValue="overview">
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

Use `Table` for any tabular data. It renders an open ledger: a `line-strong` rule under the header, a `line` hairline under each row, no row background, and an orange 5% tint on hover. Header cells are 12px uppercase `subtle`; body cells are 14px.

Pass `numeric` to `TableHead` and `TableCell` on number columns. It right-aligns the cell and applies `tabular-nums`. Set it on the header and the cells of the same column so they stay aligned.

```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/shad/table"

<Table>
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

### Card

`Card` is a bordered panel (`card` fill, `line` border). `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent` and `CardFooter` lay out a plain card. The raid card pattern adds an art header and linked rows:

- `CardArt` is a 112px (`h-28`) header with a dark gradient scrim over its children, which is where the image goes.
- `CardArtCaption` sits at the bottom of the art. It takes `title` (required) and an optional `label`, rendered as a small uppercase line above the title.
- `CardRows` wraps a list of `CardRow` links separated by hairlines.
- `CardRow` is an anchor with a trailing chevron. `accent` makes its text orange; `asChild` lets it wrap a Next.js `Link`.

```tsx
import Image from "next/image"
import Link from "next/link"
import { Card, CardArt, CardArtCaption, CardRow, CardRows } from "~/shad/card"

<Card>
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

Do not pass your own `rounded-*`, `shadow-*` or `border-*` colors to `Card`; the existing callers that do are listed under "Known exceptions awaiting migration".

### Alert

Use `Alert` for site and inline notices. It is a tinted bar with 14px text and `role="alert"`. Variants: `info` (default, `raise` fill with a `line-strong` border), `warn` (warning tint) and `alert` (error tint).

```tsx
import { Alert } from "~/shad/alert"

<Alert variant="warn">Bungie services are in maintenance.</Alert>
```

Do not fill a notice with a solid status color such as `bg-status-info`; use a variant.

### PageHeader

Every route starts with `PageHeader`. Props: `title` (required), `label` (small uppercase line above the title), `description` (muted line below it) and `actions` (right-aligned content, such as a `Button`). It renders the single `h1` of the page at 24px bold.

```tsx
import { Button } from "~/shad/button"
import { PageHeader } from "~/shad/page-header"

<PageHeader
    label="Analytics"
    title="Weekly Weapon Meta"
    description="Dec 14, 2026 - Dec 21, 2026"
    actions={<Button size="sm">Share</Button>}
/>
```

Do not write a page title as a bare `h1` or `h2` with its own size classes.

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

## Legacy tokens and components

The `fg-*`, `surface-*`, `line-*` (`line-light`, `line-medium`, `line-dark`) and `brand-*` color tokens still exist in `@theme inline` only as aliases, so pages that have not been migrated keep rendering. New code must not use them. They are deleted when the last page is migrated. The plain `line` and `line-strong` tokens are part of the current system and are not legacy.

Two older components should not be used by new pages:

- `src/components/Table.tsx`: use `Table` from `~/shad/table`. It is still used by weapon meta (`src/app/analytics/weapon-meta/WeaponTable.tsx`), `SQLTable` and `InstanceTable`.
- `src/components/TabSelector.tsx`: use `~/shad/tabs`, or the nav pattern in `src/app/analytics/AnalyticsNav.tsx`. It styles with `border-line-dark` and `border-brand`, both legacy tokens.

## Known exceptions awaiting migration

- Admin reporting tabs (`src/components/admin/reporting/reporting-tabs.tsx`, `src/components/admin/reporting/report-panel.tsx`) still pass a filled `bg-black/40` and a right border from the old tab look.
- Admin tables (`src/components/admin/reporting/tabs/report-details-tab.tsx`, `src/components/admin/reporting/tabs/instance-info-tab.tsx`) override row borders and header color with `border-white/10` and `text-white/60`.
- `src/components/overlays/DonationBanner.tsx` uses hard-coded light-gray and pink hex colors and rounded corners, and it floats over the bottom-right of the page on first paint, which hides content in screenshots.
- `src/components/overlays/DestinyServiceStatusBanner.tsx` still uses solid `status-info` and `status-warning` fills instead of `Alert`.
- `Card` callers that pass their own shadow and radius: `src/components/home/HomeBuckets.tsx`, `src/components/profile/transitory/LatestRaid.tsx`, `src/components/pgcr/pgcr-view.tsx`, `src/components/pgcr/pgcr-multi-timeline.tsx`.
- Bare `rounded` is hard-coded by Tailwind to 4px, and the radius tokens do not zero it. Six uses remain, in five files: `src/app/leaderboards/LeaderboardEntryComponent.tsx` (two), `src/components/multi/multi-loader.tsx` (two), `src/components/navigation/ShortcutsDialog.tsx`, `src/components/profile/raids/expanded/CharacterWeeklyProgress.tsx`.
- On weapon meta, the ledger header text sits 12px right of the section headings because of cell padding (`px-3`).

## Verifying a UI change

The "Verifying a change" section of `CLAUDE.md` is the authority. A styling change needs the visual gate: load the real site on main and on the branch, screenshot the same routes at 1440px and 390px, compare them, and check the console for hydration and runtime errors. Mocks or stubs of the API are not allowed; if the real data is unavailable, the PR stays in draft with "not verified: <blocker>".
