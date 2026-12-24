import React, { useMemo } from "react";

import { getGridColumns } from "./columns/gridColumns";
import { ExplorerGrid } from "./grid/ExplorerGrid";
import type { EntityListProps, ExplorerSet } from "./types";

interface EntityExplorerPreviewProps<Entity extends object, EntitySet extends ExplorerSet>
    extends EntityListProps<Entity, EntitySet> {
    /** The height of this many rows. */
    rowCount: number;
}

/** A few rows and nothing else, for a card. */
export function EntityExplorerPreview<Entity extends object, EntitySet extends ExplorerSet>({
    entityName,
    rows,
    isLoading,
    columns,
    density,
    rowCount,
    onOpen,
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
                if (!row.isSet) {
                    onOpen?.(row.entity, event);
                }
            }}
        />
    );
}
