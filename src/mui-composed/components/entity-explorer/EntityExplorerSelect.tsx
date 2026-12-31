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

type CanSelect = (row: GridRow<object, ExplorerSet>) => boolean;

const CAN_SELECT: Record<
    NonNullable<EntityExplorerSelectProps<object, ExplorerSet>["selects"]>,
    CanSelect
> = {
    entities: (row) => !isBackRow(row) && !row.isSet,
    sets: (row) => !isBackRow(row) && row.isSet,
};

/**
 * A choice of rows, and the "Select" button that calls `onSelect`. A click selects an entity; a set
 * opens, so it is selected by its check mark.
 */
export function EntityExplorerSelect<Entity extends object, EntitySet extends ExplorerSet>({
    selects = "entities",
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
        canSelect: CAN_SELECT[selects],
    });

    const { toggle } = selection;
    const openRow = useMemo(
        () =>
            getRowOpener({
                rows,
                sets,
                onEntityRow: ({ id }) => {
                    if (selects === "entities") {
                        toggle(id);
                    }
                },
            }),
        [rows, sets, selects, toggle],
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
