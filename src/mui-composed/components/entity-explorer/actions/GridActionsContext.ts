import { createContext } from "react";

import type { ExplorerIcon } from "../types";

/** An action or a tool, ready for its button or menu item. */
export interface ActionItem {
    id: string;
    label: string;
    icon: ExplorerIcon;
    isRunning: boolean;
    run: () => void;
}

/** For the grid's toolbar, which MUI renders, and the dialogs. */
export interface GridActions {
    entityName: string;
    selectedCount: number;
    selectionActions: ActionItem[];
    settingsActions: ActionItem[];
    onError: (error: unknown, message: string) => void;
}

export const GridActionsContext = createContext<GridActions | undefined>(undefined);
