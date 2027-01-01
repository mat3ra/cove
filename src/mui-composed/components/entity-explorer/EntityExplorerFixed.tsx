import { useGridApiRef } from "@mui/x-data-grid-premium";
import React, { useMemo } from "react";

import { getGridColumns } from "./columns/gridColumns";
import { PagedGrid } from "./grid/PagedGrid";
import { useAutosize } from "./hooks/useAutosize";
import { getRowOpener } from "./rows/getRowOpener";
import type { EntityExplorerFixedProps, ExplorerSet } from "./types";

/**
 * Pages of rows with exactly the given columns, which the user cannot change: no search, no toolbar
 * and no actions.
 */
export function EntityExplorerFixed<Entity extends object, EntitySet extends ExplorerSet>({
    entityName,
    rows,
    count,
    isLoading,
    state,
    onStateChange,
    columns,
    sets,
    density,
    onOpen,
    fixedRowCount,
}: EntityExplorerFixedProps<Entity, EntitySet>) {
    const gridColumns = useMemo(() => getGridColumns(columns), [columns]);
    const gridApiRef = useGridApiRef();
    useAutosize({
        gridApiRef,
        isLoading,
        hasRows: rows.length > 0 || Boolean(sets?.path.length),
    });

    return (
        <PagedGrid
            entityName={entityName}
            rows={rows}
            count={count}
            isLoading={isLoading}
            state={state}
            onStateChange={onStateChange}
            sets={sets}
            density={density}
            fixedRowCount={fixedRowCount}
            openRow={getRowOpener({
                rows,
                sets,
                onEntityRow: ({ entity }, event) => onOpen?.(entity, event),
            })}
            gridProps={{
                apiRef: gridApiRef,
                columns: gridColumns,
                disableColumnMenu: true,
                disableColumnPinning: true,
            }}
        />
    );
}
