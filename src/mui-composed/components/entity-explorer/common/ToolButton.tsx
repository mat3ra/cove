import Button, { type ButtonProps } from "@mui/material/Button";
import React from "react";

import type { ActionItem } from "../actions/GridActionsContext";
import { ToolIcon } from "./ToolIcon";

export interface ToolButtonProps extends Pick<ButtonProps, "disabled" | "variant"> {
    item: ActionItem;
}

export function ToolButton({ item, disabled, variant = "contained" }: ToolButtonProps) {
    const { id, label, icon, isRunning, run } = item;

    return (
        <Button
            id={`toolname-${id}`}
            size="small"
            variant={variant}
            disabled={disabled || isRunning}
            startIcon={<ToolIcon icon={icon} isRunning={isRunning} />}
            onClick={() => run()}>
            {label}
        </Button>
    );
}
