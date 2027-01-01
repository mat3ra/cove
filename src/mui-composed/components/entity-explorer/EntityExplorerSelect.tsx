import LibraryAdd from "@mui/icons-material/LibraryAdd";
import { useGridApiRef } from "@mui/x-data-grid-premium";
import React, { useMemo } from "react";

import { type GridRow, isBackRow } from "./columns/gridColumns";
import { alertError } from "./common/alertError";
import { ToolButton } from "./common/ToolButton";
import { SearchableGrid } from "./grid/SearchableGrid";
import { useActionRunner } from "./hooks/useActionRunner";
import { useGridSelection } from "./hooks/useGridSelection";
import { useRowDetails } from "./hooks/useRowDetails";
import { getRowOpener } from "./rows/getRowOpener";
import type { EntityExplorerSelectProps, ExplorerSet } from "./types";

const SELECT = { id: "selectItems", label: "Select", icon: LibraryAdd };

const isEntityRow = (row: GridRow<object, ExplorerSet>) => !isBackRow(row) && !row.isSet;

/** A choice of rows: a click selects the row, and the "Select" button calls `onSelect`. */
export function EntityExplorerSelect<Entity extends object, EntitySet extends ExplorerSet>({
    onSelect,
    onError = alertError,
    loadDetails,
    ...listProps
}: EntityExplorerSelectProps<Entity, EntitySet>) {
    const { rows, sets } = listProps;
    const { toItem } = useActionRunner(onError);
    const gridApiRef = useGridApiRef();
    const { detailProps } = useRowDetails({ gridApiRef, rows, loadDetails });
    const selection = useGridSelection({
        rows,
        isEnabled: true,
        canSelect: isEntityRow,
    });

    const { toggle } = selection;
    const openRow = useMemo(
        () => getRowOpener({ rows, sets, onEntityRow: ({ id }) => toggle(id) }),
        [rows, sets, toggle],
    );

    const select = async () => {
        await onSelect(selection.selectedRows.map(({ id }) => id));
        selection.clear();
    };

    return (
        <SearchableGrid
            {...listProps}
            gridApiRef={gridApiRef}
            onError={onError}
            openRow={openRow}
            headerButtons={
                <ToolButton
                    item={toItem(SELECT, select)}
                    disabled={!selection.selectedRows.length}
                />
            }
            selection={selection}
            gridProps={detailProps}
        />
    );
}
