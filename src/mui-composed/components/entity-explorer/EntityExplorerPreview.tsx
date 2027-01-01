import React, { useMemo } from "react";

import { getGridColumns } from "./columns/gridColumns";
import { ExplorerGrid } from "./grid/ExplorerGrid";
import type { EntityExplorerPreviewProps, ExplorerSet } from "./types";

/** A few rows and nothing else, for a card. */
export function EntityExplorerPreview<Entity extends object, EntitySet extends ExplorerSet>({
    entityName,
    rows,
    isLoading,
    columns,
    density,
    rowCount,
    onOpen,
    onOpenSet,
}: EntityExplorerPreviewProps<Entity, EntitySet>) {
    const gridColumns = useMemo(() => getGridColumns(columns), [columns]);

    return (
        <ExplorerGrid
            entityName={entityName}
            density={density}
            fixedRowCount={rowCount}
            hideFooter
            rows={rows}
            rowCount={rows.length}
            columns={gridColumns}
            loading={isLoading}
            disableColumnMenu
            onRowClick={({ row }, event) => {
                if (row.isSet) {
                    onOpenSet?.(row.entity, event);
                } else {
                    onOpen?.(row.entity, event);
                }
            }}
        />
    );
}
