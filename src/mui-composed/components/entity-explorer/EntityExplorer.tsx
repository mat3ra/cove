import { useGridApiRef } from "@mui/x-data-grid-premium";
import React, { type MouseEvent, Suspense, useCallback, useMemo, useState } from "react";

import { RowActionsContext } from "./actions/RowActionsContext";
import { type GridRow, isBackRow } from "./columns/gridColumns";
import { alertError } from "./common/alertError";
import { SearchableGrid } from "./grid/SearchableGrid";
import { ToolButtons } from "./header/ToolButtons";
import { useActionItems } from "./hooks/useActionItems";
import { useGridSelection } from "./hooks/useGridSelection";
import { useRowDetails } from "./hooks/useRowDetails";
import { getRowOpener } from "./rows/getRowOpener";
import { type MenuPosition, RowMenu } from "./rows/RowMenu";
import { getSetActions, getSetTools } from "./sets/setActions";
import type { EntityExplorerProps, ExplorerSet } from "./types";

const NO_ACTIONS: [] = [];

const isExplorerRow = (row: GridRow<object, ExplorerSet>) => !isBackRow(row);

/**
 * A list of entities configured with plain data and functions. It shows the rows it gets and tells
 * what the user has changed: loading the rows and keeping the state is up to its parent.
 *
 * The other explorers show less: `EntityExplorerSelect` is a choice of rows, `EntityExplorerFixed`
 * has only the columns and the pages, `EntityExplorerPreview` a few rows.
 */
export function EntityExplorer<Entity extends object, EntitySet extends ExplorerSet>({
    actions = NO_ACTIONS,
    tools = [],
    onReload,
    onOpen,
    onError = alertError,
    loadDetails,
    ...listProps
}: EntityExplorerProps<Entity, EntitySet>) {
    const { rows, sets } = listProps;
    const gridApiRef = useGridApiRef();
    const allActions = useMemo(() => [...actions, ...getSetActions(sets)], [actions, sets]);
    const hasActions = allActions.length > 0;
    const selection = useGridSelection({
        rows,
        isEnabled: allActions.some(({ places }) => places?.includes("selection")),
        canSelect: isExplorerRow,
    });
    const { detailProps, expand, collapse } = useRowDetails({
        gridApiRef,
        rows,
        loadDetails,
    });
    const [rowMenu, setRowMenu] = useState<{ rowId: string; position?: MenuPosition }>();

    const openRow = useMemo(
        () =>
            getRowOpener({
                rows,
                sets,
                onEntityRow: ({ entity }, event) => onOpen?.(entity, event),
            }),
        [rows, sets, onOpen],
    );
    const context = useMemo(
        () => ({ rows, reload: onReload, open: openRow, expand, collapse }),
        [rows, onReload, openRow, expand, collapse],
    );

    const { getRowActions, selectionActions, toolItems, renderDialog } = useActionItems({
        actions: allActions,
        tools: [...tools, ...getSetTools(sets)],
        selectedRows: selection.selectedRows,
        clearSelection: selection.clear,
        onError,
        context,
    });

    const openRowMenu = useCallback((event: MouseEvent<HTMLElement>, rowId: string) => {
        event.preventDefault();
        event.stopPropagation();
        setRowMenu({ rowId, position: { top: event.clientY - 4, left: event.clientX - 2 } });
    }, []);

    const rowActions = useMemo(
        () => ({ getRowActions, openRowMenu }),
        [getRowActions, openRowMenu],
    );
    const slotProps = useMemo(
        () =>
            hasActions
                ? {
                      row: {
                          onContextMenu: (event: MouseEvent<HTMLElement>) =>
                              openRowMenu(event, event.currentTarget.dataset.id ?? ""),
                      },
                  }
                : {},
        [hasActions, openRowMenu],
    );

    return (
        <RowActionsContext value={rowActions}>
            <SearchableGrid
                {...listProps}
                gridApiRef={gridApiRef}
                onError={onError}
                openRow={openRow}
                headerButtons={<ToolButtons tools={toolItems} />}
                selection={selection}
                selectionActions={selectionActions}
                hasRowActions={hasActions}
                gridProps={{ ...detailProps, slotProps }}>
                {hasActions ? (
                    <RowMenu
                        actions={rowMenu ? getRowActions(rowMenu.rowId, "menu") : []}
                        position={rowMenu?.position}
                        onClose={() => setRowMenu((menu) => menu && { rowId: menu.rowId })}
                    />
                ) : null}
                <Suspense fallback={null}>{renderDialog()}</Suspense>
            </SearchableGrid>
        </RowActionsContext>
    );
}
