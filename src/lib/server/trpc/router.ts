import { createTRPCRouter } from "."
import { addBadge, createBadge, listBadges, removeBadge } from "./procedures/admin/badges"
import {
    closeManyReports,
    closeReport,
    deleteReport,
    recentReports,
    reportDetails
} from "./procedures/admin/reports"
import { createVanity, removeVanity } from "./procedures/admin/vanity"
import { createMultiPGCR, getMultiPGCR, updateMultiPGCR } from "./procedures/multi/user"
import { getProfile } from "./procedures/profile/getProfile"
import { reportPGCR } from "./procedures/reporting/report-pgcr"
import { getDestinyPlayers } from "./procedures/speedrun/getDestinyPlayers"
import { createPresignedProfilePicURL } from "./procedures/user/account/createPresignedProfilePicURL"
import { removeProvider } from "./procedures/user/account/removeProvider"
import { addByAPIKey } from "./procedures/user/account/speedrun-com/addByAPIKey"
import { updateLeaderboardConfirmation } from "./procedures/user/account/speedrun/updateLeaderboardConfirmation"
import { createApiKey, listApiKeys, revokeApiKey } from "./procedures/user/apiKeys"
import { deleteUser } from "./procedures/user/delete"
import { getConnections } from "./procedures/user/getConnections"
import { getPrimaryAuthenticatedProfile } from "./procedures/user/getPrimaryAuthenticatedProfile"
import { getUnlockedProfileBorders } from "./procedures/user/getUnlockedProfileBorders"
import { updateDestinyProfiles } from "./procedures/user/updateDestinyProfiles"
import { updateProfile } from "./procedures/user/updateProfile"
import { updateUser } from "./procedures/user/updateUser"

export const appRouter = createTRPCRouter({
    // protected router for a user logged in with a session
    user: createTRPCRouter({
        createSpeedrunComAccount: addByAPIKey,
        updateSpeedrunLeaderboardConfirmation: updateLeaderboardConfirmation,

        getConnections: getConnections,
        getPrimaryProfile: getPrimaryAuthenticatedProfile,

        update: updateUser,
        updateProfile: updateProfile,
        getUnlockedProfileBorders: getUnlockedProfileBorders,
        updateDestinyProfiles: updateDestinyProfiles,
        generatePresignedIconURL: createPresignedProfilePicURL,

        apiKeys: createTRPCRouter({
            list: listApiKeys,
            create: createApiKey,
            revoke: revokeApiKey
        }),

        delete: deleteUser,
        removeByAccount: removeProvider
    }),
    // public router for finding and loading profiles
    profile: createTRPCRouter({
        getUnique: getProfile
    }),
    speedrun: createTRPCRouter({
        getDestinyPlayers
    }),
    // admin router for managing profiles and users
    admin: createTRPCRouter({
        createVanity: createVanity,
        removeVanity: removeVanity,
        listBadges: listBadges,
        addBadge: addBadge,
        removeBadge: removeBadge,
        createBadge: createBadge,
        reporting: createTRPCRouter({
            recent: recentReports,
            details: reportDetails,
            close: closeReport,
            closeMany: closeManyReports,
            delete: deleteReport
        })
    }),
    // reporting router for reporting PGCRs and players
    reporting: createTRPCRouter({
        reportPGCR: reportPGCR
    }),
    multi: createTRPCRouter({
        create: createMultiPGCR,
        get: getMultiPGCR,
        update: updateMultiPGCR
    })
})
