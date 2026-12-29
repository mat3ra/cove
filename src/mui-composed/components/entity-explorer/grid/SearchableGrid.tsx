import Refresh from "@mui/icons-material/Refresh";
import Save from "@mui/icons-material/Save";
import type { DataGridPremiumProps, GridApi } from "@mui/x-data-grid-premium";
import React, { type ReactNode, type RefObject } from "react";

import { type ActionItem, GridActionsContext } from "../actions/GridActionsContext";
import { ExplorerHeader } from "../header/ExplorerHeader";
import { useActionRunner } from "../hooks/useActionRunner";
import { useColumnProps } from "../hooks/useColumnProps";
import type { GridSelection } from "../hooks/useGridSelection";
import type { OpenRow } from "../rows/getRowOpener";
import { SetBreadcrumbs } from "../sets/SetBreadcrumbs";
import { GridToolbar } from "../toolbar/GridToolbar";
import type { ExplorerSet, SearchableListProps } from "../types";
import { PagedGrid } from "./PagedGrid";

const NO_ACTIONS: ActionItem[] = [];

const SLOTS = { toolbar: GridToolbar };

const SAVE_COLUMNS = {
    id: "save-explorer-settings",
    label: "Save Explorer Settings",
    icon: Save,
};

const RESET_COLUMNS = {
    id: "reset-explorer-settings",
    label: "Reset Explorer Settings",
    icon: Refresh,
};

interface SearchableGridProps<Entity extends object, EntitySet extends ExplorerSet>
    extends Omit<SearchableListProps<Entity, EntitySet>, "loadDetails"> {
    gridApiRef: RefObject<GridApi | null>;
    onError: (error: unknown, message: string) => void;
    openRow: OpenRow;
    /** On the right above the grid. */
    headerButtons: ReactNode;
    selection: Pick<GridSelection, "isEnabled" | "gridProps" | "selectedRows">;
    /** Shown while rows are selected. */
    selectionActions?: ActionItem[];
    /** Adds the column with the actions of a row. */
    hasRowActions?: boolean;
    gridProps: Partial<DataGridPremiumProps>;
    /** Menus and dialogs. */
    children?: ReactNode;
}

/** What `EntityExplorer` and `EntityExplorerSelect` share: the search, and columns the user can set up. */
export function SearchableGrid<Entity extends object, EntitySet extends ExplorerSet>({
    gridApiRef,
    entityName,
    rows,
    count,
    isLoading,
    state,
    onStateChange,
    columns,
    filters = [],
    search,
    savedSearches,
    columnSettings,
    sets,
    density,
    onError,
    openRow,
    headerButtons,
    selection,
    selectionActions = NO_ACTIONS,
    hasRowActions = false,
    gridProps,
    children,
}: SearchableGridProps<Entity, EntitySet>) {
    const isInSet = Boolean(sets?.path.length);
    const { toItem } = useActionRunner(onError);
    const { columnProps, saveColumns, resetColumns } = useColumnProps({
        gridApiRef,
        columns,
        columnSettings,
        isSelectable: selection.isEnabled,
        hasActions: hasRowActions,
        isLoading,
        hasRows: isInSet || rows.length > 0,
    });

    return (
        <GridActionsContext
            value={{
                entityName,
                selectedCount: selection.selectedRows.length,
                selectionActions,
                settingsActions: [
                    ...(columnSettings?.onSave ? [toItem(SAVE_COLUMNS, saveColumns)] : []),
                    ...(columnSettings?.onReset ? [toItem(RESET_COLUMNS, resetColumns)] : []),
                ],
                onError,
            }}>
            <PagedGrid
                entityName={entityName}
                rows={rows}
                count={count}
                isLoading={isLoading}
                state={state}
                onStateChange={onStateChange}
                sets={sets}
                density={density}
                openRow={openRow}
                header={
                    <>
                        <ExplorerHeader
                            entityName={entityName}
                            state={state}
                            onChange={(changes) => onStateChange({ page: 0, ...changes })}
                            filters={filters}
                            search={search}
                            savedSearches={savedSearches}>
                            {headerButtons}
                        </ExplorerHeader>
                        {sets && isInSet ? (
                            <SetBreadcrumbs path={sets.path} onOpen={sets.onOpen} />
                        ) : null}
                    </>
                }
                gridProps={{
                    ...columnProps,
                    ...selection.gridProps,
                    ...gridProps,
                    showToolbar: true,
                    slots: SLOTS,
                }}
            />
            {children}
        </GridActionsContext>
    );
}
