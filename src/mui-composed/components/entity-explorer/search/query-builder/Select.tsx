import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import React from "react";

interface SelectProps {
    value?: string;
    options: { name?: string; label: string }[];
    handleOnChange: (value: string) => void;
    testId: string;
}

export function Select({ value, options, handleOnChange, testId }: SelectProps) {
    return (
        <TextField
            select
            value={value}
            onChange={(event) => handleOnChange(event.target.value)}
            size="small"
            data-testid={testId}>
            {options.map(({ name, label }) => (
                <MenuItem key={name} value={name}>
                    {label}
                </MenuItem>
            ))}
        </TextField>
    );
}
