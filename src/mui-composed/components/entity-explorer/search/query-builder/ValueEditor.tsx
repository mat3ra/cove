import TextField from "@mui/material/TextField";
import React from "react";
import type { ValueEditorProps } from "react-querybuilder";

export function ValueEditor({
    className,
    title,
    disabled,
    value,
    inputType,
    handleOnChange,
}: ValueEditorProps) {
    return (
        <TextField
            className={className}
            title={title}
            disabled={disabled}
            size="small"
            value={value}
            type={inputType ?? undefined}
            onChange={(event) => handleOnChange(event.target.value)}
            slotProps={{ htmlInput: { "data-testid": "advanced-search-value" } }}
        />
    );
}
