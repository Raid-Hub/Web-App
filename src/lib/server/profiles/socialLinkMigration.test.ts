import { createClient } from "@libsql/client"
import { expect, test } from "bun:test"
import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"

const MIGRATIONS = join(process.cwd(), "prisma/migrations")
const SOCIAL_LINK = "20261229230000_social_link"

const sql = (name: string) => readFileSync(join(MIGRATIONS, name, "migration.sql"), "utf8")

// A link lost or garbled here disappears from someone's public profile
test("the social link migration copies linked accounts and leaves Bungie ones alone", async () => {
    const db = createClient({ url: ":memory:" })
    const earlier = readdirSync(MIGRATIONS)
        .filter(name => !name.endsWith(".toml") && name < SOCIAL_LINK)
        .sort()
    for (const name of earlier) await db.executeMultiple(sql(name))

    await db.executeMultiple(`
        INSERT INTO bungie_user (bungie_membership_id, updated_at) VALUES ('1', 0);
        INSERT INTO account (id, bungie_membership_id, type, provider, provider_account_id, display_name, url) VALUES
            ('a', '1', 'oauth', 'bungie', '1', NULL, NULL),
            ('b', '1', 'oauth', 'discord', '2', 'raider', 'https://discord.com/users/2'),
            ('c', '1', 'api-key', 'speedrun', '3', 'darkid', 'https://speedrun.com/users/darkid'),
            ('d', '1', 'oauth', 'twitch', '4', NULL, NULL);
    `)
    await db.executeMultiple(sql(SOCIAL_LINK))

    const links = await db.execute(
        "SELECT provider, display_name, url FROM social_link ORDER BY provider"
    )
    expect(links.rows.map(row => [row.provider, row.display_name, row.url])).toEqual([
        ["discord", "raider", "https://discord.com/users/2"],
        ["speedrun", "darkid", "https://speedrun.com/users/darkid"]
    ])
})
