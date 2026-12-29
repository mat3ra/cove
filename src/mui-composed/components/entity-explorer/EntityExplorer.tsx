import React, { type MouseEvent, Suspense, useState } from "react";

import { RowActionsContext } from "./actions/RowActionsContext";
import { isBackRow } from "./columns/gridColumns";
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

/**
 * A list of entities configured with plain data and functions. It shows the rows it gets and tells
 * what the user has changed: loading the rows and keeping the state is up to its parent.
 *
 * The other explorers show less: `EntityExplorerSelect` is a choice of rows, `EntityExplorerFixed`
 * has only the columns and the pages, `EntityExplorerPreview` a few rows.
 */
export function EntityExplorer<Entity extends object, EntitySet extends ExplorerSet>({
    actions = [],
    tools = [],
    onReload,
    onOpen,
    onError = alertError,
    loadDetails,
    ...listProps
}: EntityExplorerProps<Entity, EntitySet>) {
    const { rows, sets } = listProps;
    const allActions = [...actions, ...getSetActions(sets)];
    const hasActions = allActions.length > 0;
    const selection = useGridSelection({
        rows,
        isEnabled: allActions.some(({ places }) => places?.includes("selection")),
        canSelect: (row) => !isBackRow(row),
    });
    const { detailProps, expand, collapse } = useRowDetails({ rows, loadDetails });
    const [rowMenu, setRowMenu] = useState<{ rowId: string; position?: MenuPosition }>();

    const openRow = getRowOpener({
        rows,
        sets,
        onEntityRow: ({ entity }, event) => onOpen?.(entity, event),
    });

    const { getRowActions, selectionActions, toolItems, renderDialog } = useActionItems({
        actions: allActions,
        tools: [...tools, ...getSetTools(sets)],
        selectedRows: selection.selectedRows,
        clearSelection: selection.clear,
        onError,
        context: { rows, reload: onReload, open: openRow, expand, collapse },
    });

    const openRowMenu = (event: MouseEvent<HTMLElement>, rowId: string) => {
        event.preventDefault();
        event.stopPropagation();
        setRowMenu({ rowId, position: { top: event.clientY - 4, left: event.clientX - 2 } });
    };

    const menuProps = {
        onContextMenu: (event: MouseEvent<HTMLElement>) =>
            openRowMenu(event, event.currentTarget.dataset.id ?? ""),
    };

    return (
        <RowActionsContext value={{ getRowActions, openRowMenu }}>
            <SearchableGrid
                {...listProps}
                onError={onError}
                openRow={openRow}
                headerButtons={<ToolButtons tools={toolItems} />}
                selection={selection}
                selectionActions={selectionActions}
                hasRowActions={hasActions}
                gridProps={{ ...detailProps, slotProps: hasActions ? { row: menuProps } : {} }}>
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
