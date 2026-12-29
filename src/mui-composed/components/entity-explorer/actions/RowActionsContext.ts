import { type MouseEvent, createContext } from "react";

import type { ExplorerActionPlace } from "../types";
import type { ActionItem } from "./GridActionsContext";

export interface RowActionsContextValue {
    getRowActions: (rowId: string, place: ExplorerActionPlace) => ActionItem[];
    openRowMenu: (event: MouseEvent<HTMLElement>, rowId: string) => void;
}

/** For the last cell of a row, which MUI renders. */
export const RowActionsContext = createContext<RowActionsContextValue | undefined>(undefined);
