import type { DataGridPremiumProps, GridApi } from "@mui/x-data-grid-premium";
import { type RefObject, useCallback, useMemo } from "react";

import { getGridColumns } from "../columns/gridColumns";
import type { ExplorerColumn, ExplorerColumnSettings, ExplorerSet } from "../types";
import { useAutosize } from "./useAutosize";
import { useColumnSettings } from "./useColumnSettings";

interface ColumnPropsParams<Entity extends object, EntitySet extends ExplorerSet> {
    gridApiRef: RefObject<GridApi | null>;
    columns: ExplorerColumn<Entity, EntitySet>[];
    columnSettings?: ExplorerColumnSettings;
    isSelectable: boolean;
    hasActions: boolean;
    isLoading: boolean;
    hasRows: boolean;
}

/** The grid's props about the columns: which there are, and what the user has set for them. */
export function useColumnProps<Entity extends object, EntitySet extends ExplorerSet>({
    gridApiRef,
    columns,
    columnSettings = {},
    isSelectable,
    hasActions,
    isLoading,
    hasRows,
}: ColumnPropsParams<Entity, EntitySet>) {
    const { settings, savedWidths, setVisible, setPinned, setWidth, save, reset } =
        useColumnSettings(columns, columnSettings);
    const { getIsFitting } = useAutosize({ gridApiRef, isLoading, hasRows, settings });

    const gridColumns = useMemo(
        () =>
            getGridColumns(columns, {
                isExpandable: true,
                isSelectable,
                hasActions,
                widths: savedWidths,
            }),
        [columns, isSelectable, hasActions, savedWidths],
    );

    const onColumnWidthChange: NonNullable<DataGridPremiumProps["onColumnWidthChange"]> =
        useCallback(
            ({ colDef, width }) => {
                if (!getIsFitting()) {
                    setWidth(colDef.field, width);
                }
            },
            [getIsFitting, setWidth],
        );

    const settingsProps: Partial<DataGridPremiumProps> = {
        columnVisibilityModel: settings.visible,
        onColumnVisibilityModelChange: setVisible,
        pinnedColumns: settings.pinned,
        onPinnedColumnsChange: setPinned,
        onColumnWidthChange,
    };

    return {
        columnProps: { ...settingsProps, apiRef: gridApiRef, columns: gridColumns },
        saveColumns: save,
        resetColumns: reset,
    };
}
