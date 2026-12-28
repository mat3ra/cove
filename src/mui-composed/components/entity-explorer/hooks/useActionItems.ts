import { type ReactNode, useMemo, useState } from "react";

import type { ActionItem } from "../actions/GridActionsContext";
import type { ToolItem } from "../header/ToolButtons";
import type {
    ExplorerAction,
    ExplorerActionContext,
    ExplorerActionPlace,
    ExplorerRow,
    ExplorerSet,
    ExplorerTool,
} from "../types";

const DEFAULT_PLACES: ExplorerActionPlace[] = ["menu"];

type Runnable = Pick<ExplorerAction, "id" | "label" | "icon">;

interface ActionItemsParams<Entity extends object, EntitySet extends ExplorerSet> {
    actions: ExplorerAction<Entity, EntitySet>[];
    tools: ExplorerTool<Entity, EntitySet>[];
    selectedRows: ExplorerRow<Entity, EntitySet>[];
    clearSelection: () => void;
    context: ExplorerActionContext<Entity, EntitySet>;
    onError: (error: unknown, message: string) => void;
}

/** The rows of an action's dialog, by their ids: they may be loaded again while it is open. */
type OpenDialog = { actionId: string; rowIds: string[] } | { toolId: string };

/** The configured actions and tools as buttons and menu items, and the dialog one has opened. */
export function useActionItems<Entity extends object, EntitySet extends ExplorerSet>({
    actions,
    tools,
    selectedRows,
    clearSelection,
    context,
    onError,
}: ActionItemsParams<Entity, EntitySet>) {
    const { runningIds, run } = useActionRunner(onError);
    const [openDialog, setOpenDialog] = useState<OpenDialog>();
    const dialogContext = { ...context, onClose: () => setOpenDialog(undefined) };
    const dialogRows = useMemo(
        () =>
            openDialog && "rowIds" in openDialog
                ? context.rows.filter(({ id }) => openDialog.rowIds.includes(id))
                : [],
        [context.rows, openDialog],
    );

    const renderDialog = (): ReactNode => {
        if (!openDialog) {
            return null;
        }

        return "toolId" in openDialog
            ? tools.find(({ id }) => id === openDialog.toolId)?.dialog?.(dialogContext)
            : actions
                  .find(({ id }) => id === openDialog.actionId)
                  ?.dialog?.(dialogRows, dialogContext);
    };

    const toItem = (runnable: Runnable, action: () => void | Promise<void>): ActionItem => ({
        id: runnable.id,
        label: runnable.label,
        icon: runnable.icon,
        isRunning: runningIds.includes(runnable.id),
        run: () => {
            run(runnable, action).catch(console.error);
        },
    });

    const getActions = (rows: ExplorerRow<Entity, EntitySet>[], place: ExplorerActionPlace) =>
        actions.filter(
            (action) =>
                (action.places ?? DEFAULT_PLACES).includes(place) &&
                rows.every((row) => isActionAvailable(action, row)),
        );

    const runAction = (
        action: ExplorerAction<Entity, EntitySet>,
        rows: ExplorerRow<Entity, EntitySet>[],
    ) =>
        action.run
            ? action.run(rows, context)
            : setOpenDialog({ actionId: action.id, rowIds: rows.map(({ id }) => id) });

    return {
        renderDialog,
        toItem,
        toolItems: tools.map(
            (tool): ToolItem => ({
                ...toItem(tool, () =>
                    tool.run ? tool.run(context) : setOpenDialog({ toolId: tool.id }),
                ),
                menu: tool.menu,
                variant: tool.variant,
            }),
        ),
        getRowActions: (rowId: string, place: ExplorerActionPlace) => {
            const rows = context.rows.filter(({ id }) => id === rowId);

            return rows.length
                ? getActions(rows, place).map((action) =>
                      toItem(action, () => runAction(action, rows)),
                  )
                : [];
        },
        selectionActions: getActions(selectedRows, "selection").map((action) =>
            toItem(action, async () => {
                await runAction(action, selectedRows);

                if (action.run) {
                    clearSelection();
                }
            }),
        ),
    };
}

/** Until an action ends, its button shows a loader. */
function useActionRunner(onError: ActionItemsParams<object, ExplorerSet>["onError"]) {
    const [runningIds, setRunningIds] = useState<string[]>([]);

    const run = async ({ id, label }: Runnable, action: () => void | Promise<void>) => {
        setRunningIds((ids) => [...ids, id]);

        try {
            await action();
        } catch (error) {
            onError(error, `Failed: ${label}`);
        } finally {
            setRunningIds((ids) => ids.filter((runningId) => runningId !== id));
        }
    };

    return { runningIds, run };
}

function isActionAvailable<Entity extends object, EntitySet extends ExplorerSet>(
    { id, appliesTo, isAvailable }: ExplorerAction<Entity, EntitySet>,
    row: ExplorerRow<Entity, EntitySet>,
): boolean {
    return (
        (!appliesTo || appliesTo === (row.isSet ? "sets" : "entities")) &&
        (isAvailable ? isAvailable(row) : Boolean(row.permissions[id]))
    );
}
