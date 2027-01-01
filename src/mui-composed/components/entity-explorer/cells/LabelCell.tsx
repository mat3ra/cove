import Chip, { type ChipProps } from "@mui/material/Chip";
import Tooltip from "@mui/material/Tooltip";
import React from "react";

interface LabelCellProps {
    text: string;
    color: ChipProps["color"];
    /** What a short text stands for: a tooltip, and the name for screen readers. */
    description?: string;
}

/** A status: a chip filled with a color. */
export function LabelCell({ text, color, description }: LabelCellProps) {
    return (
        <Tooltip title={description}>
            <Chip
                label={text}
                size="small"
                color={color}
                sx={{ fontWeight: "bold", minWidth: "27px", minHeight: "27px" }}
            />
        </Tooltip>
    );
}
