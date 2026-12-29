"use client"

import { useQuery } from "@tanstack/react-query"
import { createContext, useContext, useMemo, type ReactNode } from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useRaidNames } from "~/hooks/useRaidNames"
import { ELEVATED_DIFFICULTIES, MASTER_VERSION_ID } from "~/lib/manifest/elevatedDifficulties"
import {
    findPantheonVersionByPath as findPantheonVersionByPathInManifest,
    getActivePantheonIds,
    getPantheonCheckpointName,
    isPantheonVersionSunset as isPantheonVersionSunsetInManifest
} from "~/lib/manifest/pantheon"
import profileTags from "~/messages/en/profile-tags.json"
import { getRaidHubApi } from "~/services/raidhub/common"
import type {
    ImageContentData,
    RaidHubActivityDefinition,
    RaidHubManifestResponse,
    RaidHubVersionDefinition
} from "~/services/raidhub/types"

type ManifestContextData = RaidHubManifestResponse & {
    listedVerions: readonly number[]
    activeRaids: readonly number[]
    activePantheonIds: readonly number[]
    pantheonVersions: readonly number[]
    activePantheonVersions: readonly number[]
    pantheonSunsetVersions: readonly number[]
    elevatedDifficulties: readonly number[]
    milestoneHashes: Map<number, RaidHubActivityDefinition>
    getVersionString(versionId: number): string
    hasVersion(versionId: number): boolean
    getActivityString(activityId: number): string
    getUrlPathForActivity(activityId: number): string | null
    getUrlPathForVersion(versionId: number): string | null
    getActivePantheonActivityId(): number | null
    isPantheonVersionSunset(versionId: number): boolean
    getDefinitionFromHash(hash: string | number): {
        activity: RaidHubActivityDefinition
        version: RaidHubVersionDefinition
    } | null
    getVersionsForActivity(activityId: number): readonly RaidHubVersionDefinition[]
    findPantheonVersionByPath(versionPath: string): RaidHubVersionDefinition | null
    getActivityDefinition(activityId: number): RaidHubActivityDefinition | null
    isChallengeMode(versionId: number): boolean
    getCheckpointName(activityId: number, versionId?: number): string | null
    getImageVariantsForActivity(activityId: number | string): readonly ImageContentData[]
    getImageVariantsForVersion(versionId: number | string): readonly ImageContentData[]
}

const ManifestContext = createContext<ManifestContextData | undefined>(undefined)

export function RaidHubManifestManager(props: {
    children: ReactNode
    serverManifest: RaidHubManifestResponse
}) {
    const { data } = useQuery<RaidHubManifestResponse>({
        queryKey: ["raidhub-manifest"],
        queryFn: ({ signal }) =>
            getRaidHubApi("/manifest", null, null, { signal }).then(res => res.response),
        initialData: props.serverManifest,
        staleTime: 1000 * 3600 // 1 hour
    })

    const raidNames = useRaidNames()
    const { t: tagText } = useTranslations("profile-tags", profileTags)
    const activityDefinitions = useMemo(
        () =>
            Object.fromEntries(
                Object.entries(data.activityDefinitions).map(([id, definition]) => [
                    id,
                    { ...definition, name: raidNames.localize(definition.name) }
                ])
            ) as RaidHubManifestResponse["activityDefinitions"],
        [data.activityDefinitions, raidNames]
    )

    const value = useMemo((): ManifestContextData => {
        const activePantheonIds = getActivePantheonIds(data)
        const activePantheonVersions = data.pantheonVersionIds ?? []
        const pantheonSunsetVersions = data.pantheonSunsetVersionIds ?? []
        const pantheonVersions = [...activePantheonVersions, ...pantheonSunsetVersions]

        return {
            ...data,
            activityDefinitions,
            listedVerions: Object.keys(data.versionDefinitions).map(Number),
            activeRaids: data.listedRaidIds.filter(id => !data.sunsetRaidIds.includes(id)),
            activePantheonIds,
            pantheonVersions,
            activePantheonVersions,
            pantheonSunsetVersions,
            elevatedDifficulties: ELEVATED_DIFFICULTIES,
            milestoneHashes: new Map(
                Object.entries(activityDefinitions)
                    .filter(([, value]) => !!value.milestoneHash)
                    .map(([, value]) => [Number(value.milestoneHash!), value])
            ),
            getVersionString(versionId) {
                const definition = data.versionDefinitions[versionId]
                if (!definition) return tagText("unknown")
                if (versionId === 1) return tagText("standard")
                if (versionId === MASTER_VERSION_ID) return tagText("master")
                return definition.name
            },
            hasVersion(versionId) {
                return versionId in data.versionDefinitions
            },
            getActivityString(activityId) {
                return activityDefinitions[activityId]?.name ?? tagText("unknown")
            },
            getUrlPathForActivity(activityId) {
                return activityDefinitions[activityId]?.path ?? null
            },
            getUrlPathForVersion(activityId) {
                return data.versionDefinitions[activityId]?.path ?? null
            },
            getActivePantheonActivityId() {
                return activePantheonIds[0] ?? null
            },
            isPantheonVersionSunset(versionId) {
                return isPantheonVersionSunsetInManifest(data, versionId)
            },
            getDefinitionFromHash(hash) {
                const obj = data.hashes[hash]
                if (!obj) return null

                return {
                    activity: activityDefinitions[obj.activityId],
                    version: data.versionDefinitions[obj.versionId]
                }
            },
            getVersionsForActivity(activityId) {
                return (data.versionsForActivity[activityId] ?? []).map(
                    v => data.versionDefinitions[v]
                )
            },
            findPantheonVersionByPath(versionPath) {
                return findPantheonVersionByPathInManifest(data, versionPath)
            },
            getActivityDefinition(activityId) {
                return activityDefinitions[activityId] ?? null
            },
            isChallengeMode(versionId) {
                return data.versionDefinitions[versionId]?.isChallengeMode ?? false
            },
            getCheckpointName(activityId, versionId) {
                if (versionId != null) {
                    const versionCheckpointName = data.versionCheckpointNames?.[versionId]
                    if (versionCheckpointName) {
                        return versionCheckpointName
                    }
                    if (pantheonVersions.includes(versionId)) {
                        const versionName = data.versionDefinitions[versionId]?.name
                        return versionName ? getPantheonCheckpointName(versionName) : null
                    }
                }
                return data.checkpointNames?.[activityId] ?? null
            },
            getImageVariantsForActivity(activityId) {
                const variants = data.splashUrls[activityId]
                return variants ?? []
            },
            getImageVariantsForVersion(versionId) {
                const variants = data.versionSplashUrls?.[versionId]
                return variants ?? []
            }
        }
    }, [data, activityDefinitions, tagText])

    return <ManifestContext.Provider value={value}>{props.children}</ManifestContext.Provider>
}

export function useRaidHubManifest() {
    const manifest = useContext(ManifestContext)
    if (manifest === undefined)
        throw new Error("Cannot use RaidHub manifest context outside of the provider")

    return manifest
}
