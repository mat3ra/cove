import {
    type GridColDef,
    GRID_CHECKBOX_SELECTION_COL_DEF,
    GRID_DETAIL_PANEL_TOGGLE_COL_DEF,
} from "@mui/x-data-grid-premium";
import React, { ReactNode } from "react";

import { TextCell } from "../cells/TextCell";
import { RowActions } from "../rows/RowActions";
import type { ExplorerColumn, ExplorerRow, ExplorerSet } from "../types";
import { ACTIONS_FIELD } from "./columnSettings";

/** The ".." row that leads out of the open set. */
interface BackRow {
    id: "back";
    isBackRow: true;
}

export const BACK_ROW: BackRow = { id: "back", isBackRow: true };

export type GridRow<Entity extends object, EntitySet extends ExplorerSet> =
    | ExplorerRow<Entity, EntitySet>
    | BackRow;

export function isBackRow(row: object): row is BackRow {
    return "isBackRow" in row;
}

const CHECKBOX_COLUMN: GridColDef = {
    ...GRID_CHECKBOX_SELECTION_COL_DEF,
    headerName: "Checkbox selection",
    maxWidth: 50,
};

const EXPAND_COLUMN: GridColDef = {
    ...GRID_DETAIL_PANEL_TOGGLE_COL_DEF,
    headerName: "Expand/Collapse",
};

const ACTIONS_COLUMN: GridColDef = {
    field: ACTIONS_FIELD,
    headerName: "Actions",
    align: "right",
    maxWidth: 250,
    sortable: false,
    disableExport: true,
    renderCell: ({ row }) => <RowActions rowId={row.id} />,
};

interface GridColumnsOptions {
    isExpandable?: boolean;
    isSelectable?: boolean;
    hasActions?: boolean;
    widths?: Record<string, number>;
}

export function getGridColumns<Entity extends object, EntitySet extends ExplorerSet>(
    columns: ExplorerColumn<Entity, EntitySet>[],
    { isExpandable, isSelectable, hasActions, widths = {} }: GridColumnsOptions = {},
): GridColDef[] {
    return [
        ...(isExpandable ? [EXPAND_COLUMN] : []),
        ...(isSelectable ? [CHECKBOX_COLUMN] : []),
        ...columns.map((column) => toGridColumn(column, widths[column.id])),
        ...(hasActions ? [ACTIONS_COLUMN] : []),
    ];
}

function toGridColumn<Entity extends object, EntitySet extends ExplorerSet>(
    column: ExplorerColumn<Entity, EntitySet>,
    savedWidth?: number,
): GridColDef<GridRow<Entity, EntitySet>> {
    const {
        id,
        title,
        isSortable = false,
        isHidden: _isHidden,
        isPinned: _isPinned,
        value: _value,
        render: _render,
        set: _set,
        back: _back,
        ...gridOptions
    } = column;

    return {
        ...gridOptions,
        ...(savedWidth ? { width: savedWidth } : {}),
        field: id,
        headerName: title,
        sortable: isSortable,
        valueGetter: (_unused, row) => getCellText(column, row),
        renderCell: ({ row }) =>
            renderCell(column, row) ?? <TextCell text={getCellText(column, row)} />,
    };
}

function getCellText<Entity extends object, EntitySet extends ExplorerSet>(
    column: ExplorerColumn<Entity, EntitySet>,
    row: GridRow<Entity, EntitySet>,
): string | undefined {
    if (isBackRow(row)) {
        return column.back?.value?.(undefined);
    }

    if (row.isSet) {
        return column.set ? column.set.value?.(row.entity) : "-";
    }

    return column.value?.(row.entity);
}

/** Undefined for a cell that shows its text. */
function renderCell<Entity extends object, EntitySet extends ExplorerSet>(
    column: ExplorerColumn<Entity, EntitySet>,
    row: GridRow<Entity, EntitySet>,
): ReactNode {
    if (isBackRow(row)) {
        return column.back?.render?.(undefined);
    }

    return row.isSet ? column.set?.render?.(row.entity) : column.render?.(row.entity);
}
