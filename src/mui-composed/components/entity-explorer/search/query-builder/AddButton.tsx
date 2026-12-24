import Add from "@mui/icons-material/Add";
import Button from "@mui/material/Button";
import React from "react";
import type { ActionProps } from "react-querybuilder";

export function AddButton({
    className,
    title,
    disabled,
    handleOnClick,
    text,
}: ActionProps & { text: string }) {
    return (
        <Button
            className={className}
            title={title}
            disabled={disabled}
            variant="outlined"
            size="small"
            color="primary"
            startIcon={<Add />}
            onClick={(event) => handleOnClick(event)}>
            {text}
        </Button>
    );
}
