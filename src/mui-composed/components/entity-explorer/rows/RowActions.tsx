import MoreVert from "@mui/icons-material/MoreVert";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import React from "react";

import { useGridActions } from "../hooks/useGridActions";

/** Shown while the pointer is over the row, see `ExplorerGrid`. */
export const ROW_BUTTONS_CLASS = "explorer-row-buttons";

/** The last cell of a row: buttons for the frequent actions, and a menu with all of them. */
export function RowActions({ rowId }: { rowId: string }) {
    const { getRowActions, openRowMenu } = useGridActions();
    const hasMenu = getRowActions(rowId, "menu").length > 0;

    return (
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Box
                id={`frequently-used-actions-${rowId}`}
                className={ROW_BUTTONS_CLASS}
                sx={{ visibility: "hidden" }}>
                {getRowActions(rowId, "row").map(({ id, label, icon: Icon, isRunning, run }) => (
                    <Tooltip
                        key={id}
                        title={label}
                        slotProps={{ tooltip: { sx: { fontSize: 10 } } }}>
                        <span>
                            <IconButton
                                size="large"
                                aria-label={label}
                                disabled={isRunning}
                                onClick={(event) => {
                                    event.stopPropagation();
                                    run();
                                }}>
                                <Icon fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                ))}
            </Box>
            {hasMenu ? (
                <IconButton
                    size="large"
                    aria-label="Actions"
                    data-id={rowId}
                    onClick={(event) => openRowMenu(event, rowId)}>
                    <MoreVert fontSize="small" />
                </IconButton>
            ) : null}
        </Box>
    );
}
