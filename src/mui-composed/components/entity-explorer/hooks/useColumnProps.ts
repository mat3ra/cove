import type { DataGridPremiumProps, GridColumnVisibilityModel } from "@mui/x-data-grid-premium";
import { useMemo } from "react";

import { getGridColumns } from "../columns/gridColumns";
import type { ExplorerColumn, ExplorerColumnSettings, ExplorerSet } from "../types";
import { useAutosize } from "./useAutosize";
import { useColumnSettings } from "./useColumnSettings";

interface ColumnPropsParams<Entity extends object, EntitySet extends ExplorerSet> {
    columns: ExplorerColumn<Entity, EntitySet>[];
    columnSettings?: ExplorerColumnSettings;
    fixedColumns?: string[];
    isSelectable: boolean;
    hasActions: boolean;
    isLoading: boolean;
    hasRows: boolean;
}

/** The grid's props about the columns: which there are, and what the user has set for them. */
export function useColumnProps<Entity extends object, EntitySet extends ExplorerSet>({
    columns,
    columnSettings = {},
    fixedColumns,
    isSelectable,
    hasActions,
    isLoading,
    hasRows,
}: ColumnPropsParams<Entity, EntitySet>) {
    const { settings, savedWidths, setVisible, setPinned, setWidth, save, reset } =
        useColumnSettings(columns, columnSettings);
    const { gridApiRef, getIsFitting } = useAutosize({ isLoading, hasRows, settings });

    const gridColumns = useMemo(
        () =>
            getGridColumns(columns, {
                isExpandable: !fixedColumns,
                isSelectable,
                hasActions,
                widths: savedWidths,
            }),
        [columns, fixedColumns, isSelectable, hasActions, savedWidths],
    );

    const settingsProps: Partial<DataGridPremiumProps> = fixedColumns
        ? {
              columnVisibilityModel: getFixedVisibility(columns, fixedColumns),
              disableColumnMenu: true,
              disableColumnPinning: true,
          }
        : {
              columnVisibilityModel: settings.visible,
              onColumnVisibilityModelChange: setVisible,
              pinnedColumns: settings.pinned,
              onPinnedColumnsChange: setPinned,
              onColumnWidthChange: ({ colDef, width }) => {
                  if (!getIsFitting()) {
                      setWidth(colDef.field, width);
                  }
              },
          };

    return {
        columnProps: { ...settingsProps, apiRef: gridApiRef, columns: gridColumns },
        saveColumns: save,
        resetColumns: reset,
    };
}

function getFixedVisibility(
    columns: { id: string }[],
    fixedColumns: string[],
): GridColumnVisibilityModel {
    return Object.fromEntries(columns.map(({ id }) => [id, fixedColumns.includes(id)]));
}
