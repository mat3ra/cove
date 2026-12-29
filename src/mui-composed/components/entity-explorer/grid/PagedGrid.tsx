import type { DataGridPremiumProps, GridSortModel } from "@mui/x-data-grid-premium";
import React, { type ReactNode, useMemo } from "react";

import { type GridRow, BACK_ROW } from "../columns/gridColumns";
import type { OpenRow } from "../rows/getRowOpener";
import type { ExplorerSet, ExplorerSort, PagedListProps } from "../types";
import { ExplorerGrid } from "./ExplorerGrid";

const PAGE_SIZES = [1, 5, 10, 20, 50, 100, 500];

/// Up to this many rows are all drawn: scrolling is smoother.
const VIRTUALIZED_ROW_COUNT = 50;

interface PagedGridProps<Entity extends object, EntitySet extends ExplorerSet>
    extends Omit<PagedListProps<Entity, EntitySet>, "columns"> {
    openRow: OpenRow;
    /** The columns, and what else the explorer adds to the grid. */
    gridProps: Partial<DataGridPremiumProps> & Pick<DataGridPremiumProps, "columns">;
    fixedRowCount?: number;
    header?: ReactNode;
}

/** The grid of the explorers with pages: one page of rows, sorting, and the ".." row of an open set. */
export function PagedGrid<Entity extends object, EntitySet extends ExplorerSet>({
    entityName,
    rows,
    count,
    isLoading,
    state,
    onStateChange,
    sets,
    density,
    openRow,
    gridProps,
    fixedRowCount,
    header,
}: PagedGridProps<Entity, EntitySet>) {
    const isInSet = Boolean(sets?.path.length);
    const gridRows: GridRow<Entity, EntitySet>[] = useMemo(
        () => (isInSet ? [BACK_ROW, ...rows] : rows),
        [isInSet, rows],
    );
    const sortModel = useMemo(() => toSortModel(state.sort), [state.sort]);

    return (
        <ExplorerGrid
            entityName={entityName}
            density={density}
            fixedRowCount={fixedRowCount}
            header={header}
            rows={gridRows}
            // -1, unknown: with 0 the grid would leave the saved page before it is loaded.
            rowCount={isLoading && !count && state.page > 0 ? -1 : count}
            loading={isLoading}
            disableVirtualization={gridRows.length < VIRTUALIZED_ROW_COUNT}
            {...gridProps}
            pagination
            pageSizeOptions={PAGE_SIZES}
            paginationModel={{ page: state.page, pageSize: state.pageSize }}
            onPaginationModelChange={({ page, pageSize }) => onStateChange({ page, pageSize })}
            sortModel={sortModel}
            onSortModelChange={(model) => onStateChange({ page: 0, sort: toExplorerSort(model) })}
            onRowClick={({ row }, event) => openRow(row.id, event)}
        />
    );
}

function toSortModel(sort: ExplorerSort[]): GridSortModel {
    return sort.map(({ columnId, direction }) => ({ field: columnId, sort: direction }));
}

function toExplorerSort(model: GridSortModel): ExplorerSort[] {
    return model.flatMap(({ field, sort }) => (sort ? [{ columnId: field, direction: sort }] : []));
}
