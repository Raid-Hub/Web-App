export type RTABoardCategory = "standard" | "any-percent" | "trio" | "prestige"

export const destiny2GameId = "4d7y5zd7"

export const SpeedrunPlacementIcons = {
    base: "https://www.speedrun.com/static/theme/prdlmnwn/",
    variants: {
        [1]: "1st",
        [2]: "2nd",
        [3]: "3rd"
    }
}

export type SpeedrunComLinkedIdentity = {
    speedrunPlayerId: string
    username: string
    destinyMembershipId: string
}

export function resolveConfirmedSpeedrunIdentities(
    playerIds: readonly string[],
    linkedIdentities: readonly SpeedrunComLinkedIdentity[],
    claimedUsernames: readonly string[]
): Map<string, string> {
    const playerIdSet = new Set(playerIds)
    const usernameCounts = new Map<string, number>()

    for (const username of claimedUsernames) {
        usernameCounts.set(username, (usernameCounts.get(username) ?? 0) + 1)
    }

    return new Map(
        linkedIdentities
            .filter(
                identity =>
                    playerIdSet.has(identity.speedrunPlayerId) &&
                    usernameCounts.get(identity.username) === 1
            )
            .map(identity => [identity.speedrunPlayerId, identity.destinyMembershipId])
    )
}

type SpeedrunValue = {
    id: string
    displayName: string
}

type SpeedrunFilterKind = "version" | "ruleset" | "patch"

export type SpeedrunFilter = {
    kind: SpeedrunFilterKind
    variableId: string
    defaultKey: string
    values: Record<string, SpeedrunValue>
}

export type SpeedrunRaidMapping = {
    categoryId: string
    variable?: {
        variableId: string
        values: Partial<Record<RTABoardCategory, SpeedrunValue>>
    }
    filters?: SpeedrunFilter[]
}

export const speedrunExpansionVariableId = "j846305l"
export const speedrunAllExpansionsKey = "all"

export const SpeedrunExpansions: { key: string; id: string; displayName: string }[] = [
    { key: "monument-of-triumph", id: "192kg2jq", displayName: "Monument of Triumph" },
    { key: "renegades", id: "le2r9vpl", displayName: "Renegades" },
    { key: "edge-of-fate", id: "qvvw9j6q", displayName: "Edge of Fate" },
    { key: "heresy", id: "q5v7exml", displayName: "Heresy" },
    { key: "revenant", id: "lmo45yj1", displayName: "Revenant" },
    { key: "echoes", id: "1pyn7wn1", displayName: "Echoes" },
    { key: "season-of-the-wish", id: "qzn6rykq", displayName: "Season of the Wish" },
    { key: "season-of-the-witch", id: "1w47j76q", displayName: "Season of the Witch" },
    { key: "season-of-the-deep", id: "qkee3g9q", displayName: "Season of the Deep" },
    { key: "season-of-defiance", id: "12v6xkvq", displayName: "Season of Defiance" },
    { key: "season-of-the-seraph", id: "0q538471", displayName: "Season of the Seraph" },
    { key: "season-of-the-plunder", id: "013gp2yl", displayName: "Season of the Plunder" },
    { key: "season-of-the-haunted", id: "zqozr55l", displayName: "Season of the Haunted" },
    { key: "season-of-the-risen", id: "mlnjzg61", displayName: "Season of the Risen" },
    { key: "season-of-the-lost", id: "9qjo7jel", displayName: "Season of the Lost" },
    { key: "season-of-the-splicer", id: "p12npp41", displayName: "Season of the Splicer" },
    { key: "season-of-the-chosen", id: "0q5y2znl", displayName: "Season of the Chosen" },
    { key: "season-of-the-hunt", id: "5lezjrpl", displayName: "Season of the Hunt" },
    { key: "season-of-arrivals", id: "gq7kx3n1", displayName: "Season of Arrivals" },
    { key: "season-of-the-worthy", id: "klrn39j1", displayName: "Season of the Worthy" },
    { key: "season-of-dawn", id: "9qje4xo1", displayName: "Season of Dawn" },
    { key: "shadowkeep", id: "z198wryq", displayName: "Shadowkeep" },
    { key: "forsaken", id: "p12x8zdl", displayName: "Forsaken" }
]

const ruleset = (
    variableId: string,
    unrestricted: string,
    restricted: string,
    historical?: string
): SpeedrunFilter => ({
    kind: "ruleset",
    variableId,
    defaultKey: "unrestricted",
    values: {
        unrestricted: { id: unrestricted, displayName: "Unrestricted" },
        restricted: { id: restricted, displayName: "Restricted" },
        ...(historical ? { historical: { id: historical, displayName: "Historical" } } : {})
    }
})

const gardenPatch: SpeedrunFilter = {
    kind: "patch",
    variableId: "5lyy6ygl",
    defaultKey: "current-patch",
    values: {
        "current-patch": { id: "1pyo38k1", displayName: "Current Patch" },
        historical: { id: "qke0g7yq", displayName: "Historical" }
    }
}

const desertPerpetualVersion: SpeedrunFilter = {
    kind: "version",
    variableId: "ylq4y4zn",
    defaultKey: "normal",
    values: {
        normal: { id: "ln8mp30l", displayName: "Normal" },
        epic: { id: "10vjg7wl", displayName: "Epic" }
    }
}

export const SpeedrunRaidAliases: Record<string, { raid: string; selection: { version: string } }> =
    {
        desertperpetualepic: { raid: "desertperpetual", selection: { version: "epic" } }
    }

export const SpeedrunVariables: Record<string, SpeedrunRaidMapping> = {
    leviathan: {
        categoryId: "jdzvzqvk",
        variable: {
            variableId: "68kmerkl",
            values: {
                standard: { id: "4qy4j26q", displayName: "Normal" },
                prestige: { id: "mln3zvoq", displayName: "Prestige" }
            }
        }
    },
    eaterofworlds: {
        categoryId: "824r4ygd"
    },
    spireofstars: {
        categoryId: "9d8g973k"
    },
    lastwish: {
        categoryId: "02qlzqpk",
        variable: {
            variableId: "j84km3wn",
            values: {
                standard: { id: "8107wkol", displayName: "All Encounters" },
                trio: { id: "810292jq", displayName: "Trio All Encounters" },
                "any-percent": { id: "9qjdxk7q", displayName: "Any %" }
            }
        }
    },
    scourgeofthepast: {
        categoryId: "mkernrnd",
        variable: {
            variableId: "5ly7jpgl",
            values: {
                "any-percent": { id: "mln32enq", displayName: "Any %" },
                standard: { id: "4qy467dq", displayName: "No Major Glitches" }
            }
        }
    },
    crownofsorrow: {
        categoryId: "8241elw2"
    },
    gardenofsalvation: {
        categoryId: "7dgng872",
        variable: {
            variableId: "wl3d3gy8",
            values: {
                standard: { id: "4lxn3041", displayName: "Any %" },
                trio: { id: "814z3kvl", displayName: "Trio" }
            }
        },
        filters: [gardenPatch]
    },
    deepstonecrypt: {
        categoryId: "zd3oymnd",
        variable: {
            variableId: "789dj59n",
            values: {
                standard: { id: "zqo4dmx1", displayName: "Any %" },
                trio: { id: "013g3wxl", displayName: "Trio" }
            }
        }
    },
    vaultofglass: {
        categoryId: "q25x58vk",
        variable: {
            variableId: "e8mqrmwn",
            values: {
                standard: { id: "jqzj7eml", displayName: "Any %" },
                trio: { id: "klrgw42q", displayName: "Trio" }
            }
        },
        filters: [ruleset("yn2k4w2n", "192ev0yq", "12vjkgdq")]
    },
    vowofthedisciple: {
        categoryId: "7kj909n2",
        variable: {
            variableId: "gnx2yo48",
            values: {
                standard: { id: "q75vror1", displayName: "Any %" },
                trio: { id: "1gnw26ol", displayName: "Trio" }
            }
        },
        filters: [ruleset("j840k64l", "qznzvn8q", "lr3oj3ml")]
    },
    kingsfall: {
        categoryId: "9kvlp902",
        variable: {
            variableId: "9l75odz8",
            values: {
                standard: { id: "192joekq", displayName: "Any %" },
                trio: { id: "12v6yjkq", displayName: "Trio" }
            }
        }
    },
    rootofnightmares: {
        categoryId: "9d88x6ld",
        variable: {
            variableId: "jlzxvz78",
            values: {
                standard: { id: "1dkzgmjl", displayName: "Any %" },
                trio: { id: "14o50mjq", displayName: "Trio" }
            }
        },
        filters: [ruleset("6njxo3p8", "1gn63dxl", "qznwme4q", "lr3dr40l")]
    },
    crotasend: {
        categoryId: "wdm1pm3d",
        variable: {
            variableId: "onv91378",
            values: {
                standard: { id: "1py4nxg1", displayName: "Any %" },
                trio: { id: "qke98znq", displayName: "Trio" }
            }
        }
    },
    salvationsedge: {
        categoryId: "9kvzop8d",
        variable: {
            variableId: "yn26d2gl",
            values: {
                "any-percent": { id: "1w4o3xmq", displayName: "Any %" },
                trio: { id: "qoxod65q", displayName: "Trio" }
            }
        },
        filters: [ruleset("5ly4q1jl", "192epr0q", "12vj0z7q")]
    },
    desertperpetual: {
        categoryId: "xk94rygd",
        variable: {
            variableId: "789eozql",
            values: {
                standard: { id: "139ezed1", displayName: "All Encounters" },
                trio: { id: "1w4o3jmq", displayName: "Trio All Encounters" },
                "any-percent": { id: "qvvwjw7q", displayName: "Any %" }
            }
        },
        filters: [desertPerpetualVersion, ruleset("9l7mzrql", "q5vwmd7l", "lx52km31")]
    }
}
