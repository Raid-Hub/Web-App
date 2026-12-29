-- CreateTable
CREATE TABLE "social_link" (
    "owner_membership_id" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "url" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("owner_membership_id", "provider"),
    CONSTRAINT "social_link_owner_membership_id_fkey" FOREIGN KEY ("owner_membership_id") REFERENCES "bungie_user" ("bungie_membership_id") ON DELETE CASCADE ON UPDATE CASCADE
);


-- Copy the links people already have. The old rows stay until Auth.js is gone, so a rollback loses nothing.
INSERT INTO "social_link" ("owner_membership_id", "provider", "display_name", "url")
SELECT "bungie_membership_id", "provider", "display_name", "url" FROM "account"
WHERE "provider" IN ('discord', 'twitter', 'twitch', 'youtube', 'speedrun') AND "display_name" IS NOT NULL
ON CONFLICT DO NOTHING;
