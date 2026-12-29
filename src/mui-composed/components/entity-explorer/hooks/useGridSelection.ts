import type { DataGridPremiumProps } from "@mui/x-data-grid-premium";
import { useCallback, useMemo, useState } from "react";

import type { GridRow } from "../columns/gridColumns";
import type { ExplorerRow, ExplorerSet } from "../types";

interface GridSelectionParams<Entity extends object, EntitySet extends ExplorerSet> {
    rows: ExplorerRow<Entity, EntitySet>[];
    isEnabled: boolean;
    /** A module-level function. */
    canSelect: (row: GridRow<Entity, EntitySet>) => boolean;
}

/** The rows with a check mark. */
export function useGridSelection<Entity extends object, EntitySet extends ExplorerSet>({
    rows,
    isEnabled,
    canSelect,
}: GridSelectionParams<Entity, EntitySet>) {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    const gridProps: Partial<DataGridPremiumProps> = useMemo(
        () =>
            isEnabled
                ? {
                      checkboxSelection: true,
                      isRowSelectable: ({ row }) => canSelect(row),
                      rowSelectionModel: { type: "include", ids: new Set(selectedIds) },
                      onRowSelectionModelChange: ({ ids }) => setSelectedIds([...ids].map(String)),
                  }
                : {},
        [isEnabled, canSelect, selectedIds],
    );

    return {
        isEnabled,
        gridProps,
        // Not all the selected ids: a row may have gone since.
        selectedRows: rows.filter(({ id }) => selectedIds.includes(id)),
        clear: () => setSelectedIds([]),
        toggle: useCallback(
            (rowId: string) =>
                setSelectedIds((ids) =>
                    ids.includes(rowId) ? ids.filter((id) => id !== rowId) : [...ids, rowId],
                ),
            [],
        ),
    };
}

export type GridSelection = ReturnType<typeof useGridSelection>;
