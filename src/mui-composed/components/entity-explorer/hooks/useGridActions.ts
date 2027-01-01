import { use } from "react";

import { type GridActions, GridActionsContext } from "../actions/GridActionsContext";

export function useGridActions(): GridActions {
    const gridActions = use(GridActionsContext);

    if (!gridActions) {
        throw new Error("GridActionsContext is not provided");
    }

    return gridActions;
}
