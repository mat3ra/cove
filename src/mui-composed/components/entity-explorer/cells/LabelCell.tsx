import Chip, { type ChipProps } from "@mui/material/Chip";
import React from "react";

/** A status: a chip filled with a color. */
export function LabelCell({ text, color }: { text: string; color: ChipProps["color"] }) {
    return (
        <Chip
            label={text}
            size="small"
            color={color}
            sx={{
                fontSize: "12px",
                fontWeight: "bold",
                minWidth: "27px",
                minHeight: "27px",
                color: color === "default" ? "text.primary" : "white",
            }}
        />
    );
}
