import type { MouseEvent } from "react";

import { BACK_ROW } from "../columns/gridColumns";
import type { ExplorerEntityRow, ExplorerRow, ExplorerSet, ExplorerSetNavigation } from "../types";

export type OpenRow = (rowId: string, event?: MouseEvent<HTMLElement>) => void;

interface RowOpenerParams<Entity extends object, EntitySet extends ExplorerSet> {
    rows: ExplorerRow<Entity, EntitySet>[];
    sets?: ExplorerSetNavigation;
    onEntityRow: (row: ExplorerEntityRow<Entity>, event?: MouseEvent<HTMLElement>) => void;
}

/** What a click on a row does: a set opens, the ".." row leads out of it, the rest is `onEntityRow`. */
export function getRowOpener<Entity extends object, EntitySet extends ExplorerSet>({
    rows,
    sets,
    onEntityRow,
}: RowOpenerParams<Entity, EntitySet>): OpenRow {
    return (rowId, event) => {
        const row = rows.find(({ id }) => id === rowId);

        if (rowId === BACK_ROW.id) {
            sets?.onOpen(sets.path[1]?.id);
        } else if (row?.isSet) {
            sets?.onOpen(rowId);
        } else if (row) {
            onEntityRow(row, event);
        }
    };
}
