import Remove from "@mui/icons-material/Remove";
import IconButton from "@mui/material/IconButton";
import React from "react";
import type { ActionProps } from "react-querybuilder";

export function RemoveButton({ className, title, disabled, handleOnClick }: ActionProps) {
    return (
        <IconButton
            className={className}
            title={title}
            disabled={disabled}
            size="small"
            color="secondary"
            onClick={(event) => handleOnClick(event)}>
            <Remove />
        </IconButton>
    );
}
