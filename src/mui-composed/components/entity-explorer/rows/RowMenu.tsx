import Box from "@mui/material/Box";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import React, { MouseEvent } from "react";

import type { ActionItem } from "../actions/GridActionsContext";

export interface MenuPosition {
    top: number;
    left: number;
}

interface RowMenuProps {
    actions: ActionItem[];
    position?: MenuPosition;
    onClose: () => void;
}

/** The menu of a row, at the pointer: from the row's button or a right click. */
export function RowMenu({ actions, position, onClose }: RowMenuProps) {
    return (
        <Menu
            open={Boolean(position) && actions.length > 0}
            onClose={onClose}
            anchorReference="anchorPosition"
            anchorPosition={position}
            slotProps={{
                root: {
                    className: "context-menu-root",
                    onContextMenu: (event: MouseEvent) => {
                        event.preventDefault();
                        onClose();
                    },
                },
                paper: { className: "context-menu-paper" },
            }}>
            {actions.map(({ id, label, icon: Icon, isRunning, run }) => (
                <MenuItem
                    id={id}
                    key={id}
                    disabled={isRunning}
                    onClick={() => {
                        run();
                        onClose();
                    }}>
                    <Box sx={{ mr: 1, minWidth: 26, display: "flex", alignItems: "center" }}>
                        <Icon fontSize="small" />
                    </Box>
                    <Typography
                        variant="caption"
                        className="DropdownItemText"
                        sx={{ color: "text.primary" }}>
                        {label}
                    </Typography>
                </MenuItem>
            ))}
        </Menu>
    );
}
