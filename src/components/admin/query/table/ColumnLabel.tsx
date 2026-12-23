import { useEffect, useState } from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useLocalStorageObject } from "~/hooks/util/useLocalStorage"
import adminQuery from "~/messages/en/admin-query.json"
import { Input } from "~/shad/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shad/select"
import { TableHead } from "~/shad/table"
import { ColumnFormats } from "./formats"

export const ColumnLabel = ({
    label,
    isEditing,
    setColumnFn
}: {
    label: string
    isEditing: boolean
    setColumnFn: (label: string, fn: (typeof ColumnFormats)[keyof typeof ColumnFormats]) => void
}) => {
    const { t } = useTranslations("admin-query", adminQuery)
    const [isMounted, setIsMounted] = useState(false)
    const [customLabel, saveLabel] = useLocalStorageObject<string>({
        storageKey: "admin-query-table-column-label",
        paramKey: label,
        defaultValue: label
    })

    const [customDataType, saveDataType] = useLocalStorageObject<keyof typeof ColumnFormats>({
        storageKey: "admin-query-table-data-type",
        paramKey: label,
        defaultValue: "string"
    })

    const [editingLabel, setEditingLabel] = useState(customLabel)
    const [editingDataType, setEditingDataType] = useState(customDataType)

    useEffect(() => {
        setEditingLabel(customLabel)
    }, [customLabel])

    useEffect(() => {
        setEditingDataType(customDataType)
    }, [customDataType])

    useEffect(() => {
        setIsMounted(true)
        if (isMounted && !isEditing) {
            saveLabel(editingLabel)
            saveDataType(editingDataType)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isEditing])

    useEffect(
        () => setColumnFn(label, ColumnFormats[editingDataType]),
        [editingDataType, label, setColumnFn]
    )

    return (
        <TableHead>
            {isEditing ? (
                <div className="flex flex-col gap-1 font-normal tracking-normal normal-case">
                    <label className="text-xs">{label}</label>
                    <Input
                        type="text"
                        value={editingLabel}
                        onChange={e => setEditingLabel(e.target.value)}
                        placeholder={t("columnNamePlaceholder")}
                    />
                    <Select
                        value={editingDataType}
                        onValueChange={value =>
                            setEditingDataType(value as keyof typeof ColumnFormats)
                        }>
                        <SelectTrigger id="selector" size="sm" className="w-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.keys(ColumnFormats).map(key => (
                                <SelectItem key={key} value={key}>
                                    {key}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            ) : (
                customLabel
            )}
        </TableHead>
    )
}
