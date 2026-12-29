import LibraryAdd from "@mui/icons-material/LibraryAdd";
import React from "react";

import { isBackRow } from "./columns/gridColumns";
import { alertError } from "./common/alertError";
import { ToolButton } from "./common/ToolButton";
import { SearchableGrid } from "./grid/SearchableGrid";
import { useActionRunner } from "./hooks/useActionRunner";
import { useGridSelection } from "./hooks/useGridSelection";
import { useRowDetails } from "./hooks/useRowDetails";
import { getRowOpener } from "./rows/getRowOpener";
import type { EntityExplorerSelectProps, ExplorerSet } from "./types";

const SELECT = { id: "selectItems", label: "Select", icon: LibraryAdd };

/** A choice of rows: a click selects the row, and the "Select" button calls `onSelect`. */
export function EntityExplorerSelect<Entity extends object, EntitySet extends ExplorerSet>({
    onSelect,
    onError = alertError,
    loadDetails,
    ...listProps
}: EntityExplorerSelectProps<Entity, EntitySet>) {
    const { rows, sets } = listProps;
    const { toItem } = useActionRunner(onError);
    const { detailProps } = useRowDetails({ rows, loadDetails });
    const selection = useGridSelection({
        rows,
        isEnabled: true,
        canSelect: (row) => !isBackRow(row) && !row.isSet,
    });

    const select = async () => {
        await onSelect(selection.selectedRows.map(({ id }) => id));
        selection.clear();
    };

    return (
        <SearchableGrid
            {...listProps}
            onError={onError}
            openRow={getRowOpener({
                rows,
                sets,
                onEntityRow: ({ id }) => selection.toggle(id),
            })}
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
