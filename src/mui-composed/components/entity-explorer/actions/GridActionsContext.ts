import { type MouseEvent, createContext } from "react";

import type { ExplorerActionPlace, ExplorerIcon } from "../types";

/** An action or a tool, ready for its button or menu item. */
export interface ActionItem {
    id: string;
    label: string;
    icon: ExplorerIcon;
    isRunning: boolean;
    run: () => void;
}

/** For the parts of the grid that MUI renders (the row actions, the toolbar) and the dialogs. */
export interface GridActions {
    entityName: string;
    getRowActions: (rowId: string, place: ExplorerActionPlace) => ActionItem[];
    openRowMenu: (event: MouseEvent<HTMLElement>, rowId: string) => void;
    selectedCount: number;
    selectionActions: ActionItem[];
    settingsActions: ActionItem[];
    onError: (error: unknown, message: string) => void;
}

export const GridActionsContext = createContext<GridActions | undefined>(undefined);
