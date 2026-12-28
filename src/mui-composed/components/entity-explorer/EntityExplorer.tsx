import LibraryAdd from "@mui/icons-material/LibraryAdd";
import Refresh from "@mui/icons-material/Refresh";
import Save from "@mui/icons-material/Save";
import type { DataGridPremiumProps, GridRowParams, GridSortModel } from "@mui/x-data-grid-premium";
import React, { type MouseEvent, Suspense, useMemo, useState } from "react";

import { showErrorAlert } from "../../../other/alerts";
import { GridActionsContext } from "./actions/GridActionsContext";
import { type GridRow, BACK_ROW, isBackRow } from "./columns/gridColumns";
import { ExplorerGrid } from "./grid/ExplorerGrid";
import { ExplorerHeader } from "./header/ExplorerHeader";
import { useActionItems } from "./hooks/useActionItems";
import { useColumnProps } from "./hooks/useColumnProps";
import { useGridSelection } from "./hooks/useGridSelection";
import { getRowDetailsHeight, RowDetails } from "./rows/RowDetails";
import { type MenuPosition, RowMenu } from "./rows/RowMenu";
import { getSetActions, getSetTools } from "./sets/setActions";
import { SetBreadcrumbs } from "./sets/SetBreadcrumbs";
import { GridToolbar } from "./toolbar/GridToolbar";
import type { EntityExplorerProps, ExplorerSet, ExplorerSort, ExplorerState } from "./types";

const PAGE_SIZES = [1, 5, 10, 20, 50, 100, 500];

/// Up to this many rows are all drawn: scrolling is smoother.
const VIRTUALIZED_ROW_COUNT = 50;

const SELECT = { id: "selectItems", label: "Select", icon: LibraryAdd };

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

/**
 * A list of entities configured with plain data and functions. It shows the rows it gets and tells
 * what the user has changed: loading the rows and keeping the state is up to its parent.
 */
export function EntityExplorer<Entity extends object, EntitySet extends ExplorerSet>({
    entityName,
    rows,
    count,
    isLoading,
    onReload,
    state,
    onStateChange,
    columns,
    actions = [],
    tools = [],
    filters = [],
    search,
    savedSearches,
    columnSettings,
    sets,
    density,
    onOpen,
    onSelect,
    onError = alertError,
    fixedColumns,
    fixedRowCount,
    disableToolbar,
    disableActions,
}: EntityExplorerProps<Entity, EntitySet>) {
    /** Any change but one of the page itself goes back to the first page. */
    const change = (changes: Partial<ExplorerState>) => onStateChange({ page: 0, ...changes });

    const allActions = [...actions, ...getSetActions(sets)];
    const hasActions = !disableActions && !onSelect && allActions.length > 0;
    const isSelectable =
        Boolean(onSelect) ||
        (hasActions && allActions.some(({ places }) => places?.includes("selection")));
    const selection = useGridSelection({
        rows,
        isEnabled: isSelectable,
        // A set is no choice, but it can be moved or shared.
        canSelect: (row) => !isBackRow(row) && !(onSelect && row.isSet),
    });

    const [expandedIds, setExpandedIds] = useState<string[]>([]);
    const [rowMenu, setRowMenu] = useState<{ rowId: string; position?: MenuPosition }>();

    const openRow = (rowId: string, event?: MouseEvent<HTMLElement>) => {
        const row = rows.find(({ id }) => id === rowId);

        if (rowId === BACK_ROW.id) {
            sets?.onOpen(sets.path[1]?.id);
        } else if (row?.isSet) {
            sets?.onOpen(rowId);
        } else if (row) {
            onOpen?.(row.entity, event);
        }
    };

    const { getRowActions, selectionActions, toolItems, toItem, renderDialog } = useActionItems({
        actions: allActions,
        tools: [...tools, ...getSetTools(sets)],
        selectedRows: selection.selectedRows,
        clearSelection: selection.clear,
        onError,
        context: {
            rows,
            reload: onReload,
            open: openRow,
            expand: (ids) => setExpandedIds((previous) => [...new Set([...previous, ...ids])]),
            collapse: (ids) =>
                setExpandedIds((previous) => previous.filter((id) => !ids.includes(id))),
        },
    });

    const isInSet = Boolean(sets?.path.length);
    const gridRows: GridRow<Entity, EntitySet>[] = useMemo(
        () => (isInSet ? [BACK_ROW, ...rows] : rows),
        [isInSet, rows],
    );
    const { columnProps, saveColumns, resetColumns } = useColumnProps({
        columns,
        columnSettings,
        fixedColumns,
        isSelectable,
        hasActions,
        isLoading,
        hasRows: gridRows.length > 0,
    });
    const sortModel = useMemo(() => toSortModel(state.sort), [state.sort]);

    const detailProps: Partial<DataGridPremiumProps> = fixedColumns
        ? {}
        : {
              getDetailPanelContent: getRowDetails,
              getDetailPanelHeight: getRowDetailsHeight,
              detailPanelExpandedRowIds: new Set(expandedIds),
              onDetailPanelExpandedRowIdsChange: (ids) => setExpandedIds([...ids].map(String)),
          };

    const openRowMenu = (event: MouseEvent<HTMLElement>, rowId: string) => {
        event.preventDefault();
        event.stopPropagation();
        setRowMenu({ rowId, position: { top: event.clientY - 4, left: event.clientX - 2 } });
    };

    return (
        <GridActionsContext
            value={{
                entityName,
                getRowActions,
                openRowMenu,
                selectedCount: selection.selectedRows.length,
                selectionActions,
                settingsActions: [
                    ...(columnSettings?.onSave ? [toItem(SAVE_COLUMNS, saveColumns)] : []),
                    ...(columnSettings?.onReset ? [toItem(RESET_COLUMNS, resetColumns)] : []),
                ],
                onError,
            }}>
            <ExplorerGrid
                entityName={entityName}
                density={density}
                fixedRowCount={fixedRowCount}
                header={
                    disableToolbar ? null : (
                        <>
                            <ExplorerHeader
                                entityName={entityName}
                                state={state}
                                onChange={change}
                                filters={filters}
                                search={search}
                                savedSearches={savedSearches}
                                tools={toolItems}
                                select={
                                    onSelect && {
                                        item: toItem(SELECT, async () => {
                                            await onSelect(
                                                selection.selectedRows.map(({ id }) => id),
                                            );
                                            selection.clear();
                                        }),
                                        disabled: !selection.selectedRows.length,
                                    }
                                }
                            />
                            {sets && isInSet ? (
                                <SetBreadcrumbs path={sets.path} onOpen={sets.onOpen} />
                            ) : null}
                        </>
                    )
                }
                rows={gridRows}
                // -1, unknown: with 0 the grid would leave the saved page before it is loaded.
                rowCount={isLoading && !count && state.page > 0 ? -1 : count}
                loading={isLoading}
                disableVirtualization={gridRows.length < VIRTUALIZED_ROW_COUNT}
                {...columnProps}
                {...selection.gridProps}
                {...detailProps}
                pagination
                pageSizeOptions={PAGE_SIZES}
                paginationModel={{ page: state.page, pageSize: state.pageSize }}
                onPaginationModelChange={change}
                sortModel={sortModel}
                onSortModelChange={(model) => change({ sort: toExplorerSort(model) })}
                onRowClick={({ row }, event) => {
                    if (onSelect && !isBackRow(row) && !row.isSet) {
                        selection.toggle(row.id);
                    } else {
                        openRow(row.id, event);
                    }
                }}
                showToolbar={!disableToolbar}
                slots={{ toolbar: GridToolbar }}
                slotProps={{
                    row: hasActions
                        ? {
                              onContextMenu: (event: MouseEvent<HTMLElement>) =>
                                  openRowMenu(event, event.currentTarget.dataset.id ?? ""),
                          }
                        : {},
                }}
            />
            {hasActions ? (
                <RowMenu
                    actions={rowMenu ? getRowActions(rowMenu.rowId, "menu") : []}
                    position={rowMenu?.position}
                    onClose={() => setRowMenu((menu) => menu && { rowId: menu.rowId })}
                />
            ) : null}
            <Suspense fallback={null}>{renderDialog()}</Suspense>
        </GridActionsContext>
    );
}

function alertError(error: unknown, message: string) {
    console.error(error);
    showErrorAlert(message);
}

function toSortModel(sort: ExplorerSort[]): GridSortModel {
    return sort.map(({ columnId, direction }) => ({ field: columnId, sort: direction }));
}

function toExplorerSort(model: GridSortModel): ExplorerSort[] {
    return model.flatMap(({ field, sort }) => (sort ? [{ columnId: field, direction: sort }] : []));
}

function getRowDetails({ row }: GridRowParams<GridRow<object, ExplorerSet>>) {
    return isBackRow(row) ? null : <RowDetails id={row.id} entity={row.entity} />;
}
