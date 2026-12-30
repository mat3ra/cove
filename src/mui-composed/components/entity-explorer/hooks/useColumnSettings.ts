import {
    type GridColumnVisibilityModel,
    type GridPinnedColumnFields,
    GRID_CHECKBOX_SELECTION_FIELD,
    GRID_DETAIL_PANEL_TOGGLE_FIELD,
} from "@mui/x-data-grid-premium";
import { useMemo, useState } from "react";

import { ACTIONS_FIELD } from "../columns/gridColumns";
import type { ExplorerColumn, ExplorerColumnSettings, SavedColumns } from "../types";

export interface GridSettings {
    visible: GridColumnVisibilityModel;
    pinned: GridPinnedColumnFields;
    /** The widths the user has chosen. The other columns are fitted to their content. */
    widths: Record<string, number>;
}

type SettingsColumn = Pick<ExplorerColumn<never, never>, "id" | "isHidden" | "pinned">;

/** Which columns are shown, pinned and how wide. */
export function useColumnSettings(
    columns: SettingsColumn[],
    { saved: savedColumns, onSave, onReset }: ExplorerColumnSettings,
) {
    const [saved, setSaved] = useState(() => toGridSettings(columns, savedColumns));
    const [settings, setSettings] = useState(saved);

    const setters = useMemo(() => {
        const change = (changes: Partial<GridSettings>) =>
            setSettings((previous) => ({ ...previous, ...changes }));

        return {
            setVisible: (visible: GridColumnVisibilityModel) => change({ visible }),
            setPinned: (pinned: GridPinnedColumnFields) =>
                change({ pinned: moveActionsToEnd(pinned) }),
            setWidth: (field: string, width: number) =>
                setSettings((previous) => ({
                    ...previous,
                    widths: { ...previous.widths, [field]: width },
                })),
        };
    }, []);

    const save = async () => {
        await onSave?.({
            pinnedColumns: settings.pinned,
            visibleColumns: getVisibleColumns(columns, settings.visible),
            columnWidths: settings.widths,
        });
    };

    const reset = async () => {
        await onReset?.();
        const defaults = toGridSettings(columns);
        setSaved(defaults);
        setSettings(defaults);
    };

    return { settings, savedWidths: saved.widths, ...setters, save, reset };
}

function toGridSettings(columns: SettingsColumn[], saved?: SavedColumns): GridSettings {
    return {
        visible: Object.fromEntries(
            getToggleableColumns(columns).map(({ id, isHidden }) => [
                id,
                saved ? Boolean(saved.visibleColumns?.includes(id)) : !isHidden,
            ]),
        ),
        pinned: saved?.pinnedColumns ?? getDefaultPinned(columns),
        widths: saved?.columnWidths ?? {},
    };
}

function getToggleableColumns(columns: SettingsColumn[]): SettingsColumn[] {
    return [
        { id: GRID_CHECKBOX_SELECTION_FIELD },
        { id: GRID_DETAIL_PANEL_TOGGLE_FIELD, isHidden: true },
        ...columns,
    ];
}

function getDefaultPinned(columns: SettingsColumn[]): GridPinnedColumnFields {
    const getPinnedTo = (side: "left" | "right") =>
        columns.filter(({ pinned }) => pinned === side).map(({ id }) => id);

    return {
        left: [
            GRID_CHECKBOX_SELECTION_FIELD,
            GRID_DETAIL_PANEL_TOGGLE_FIELD,
            ...getPinnedTo("left"),
        ],
        right: [...getPinnedTo("right"), ACTIONS_FIELD],
    };
}

/** The grid leaves a column out of its model when it is visible. */
function getVisibleColumns(columns: SettingsColumn[], visible: GridColumnVisibilityModel) {
    return getToggleableColumns(columns)
        .map(({ id }) => id)
        .filter((id) => visible[id] !== false);
}

/** A column the user pins to the right goes before the actions. */
function moveActionsToEnd({ left, right = [] }: GridPinnedColumnFields): GridPinnedColumnFields {
    return {
        left,
        right: right.includes(ACTIONS_FIELD)
            ? [...right.filter((field) => field !== ACTIONS_FIELD), ACTIONS_FIELD]
            : right,
    };
}
