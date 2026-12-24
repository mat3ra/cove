import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import React from "react";
import type { CombinatorSelectorProps } from "react-querybuilder";

export function CombinatorSelector({ value, handleOnChange }: CombinatorSelectorProps) {
    return (
        <ToggleButtonGroup
            value={value}
            exclusive
            onChange={(_event, newValue) => {
                if (newValue !== null) {
                    handleOnChange(newValue);
                }
            }}
            size="small"
            aria-label="combinator">
            <ToggleButton value="and" aria-label="and">
                AND
            </ToggleButton>
            <ToggleButton value="or" aria-label="or">
                OR
            </ToggleButton>
        </ToggleButtonGroup>
    );
}
