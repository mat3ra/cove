import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import React from "react";

interface ChipsCellProps {
    items?: string[];
    variant?: "filled" | "outlined";
}

export function ChipsCell({ items = [], variant = "outlined" }: ChipsCellProps) {
    return (
        <Box sx={{ overflow: "auto" }}>
            {items.map((item, index) => (
                <Chip
                    // eslint-disable-next-line react/no-array-index-key -- names can repeat
                    key={`${item}-${index}`}
                    label={item}
                    size="small"
                    variant={variant}
                    sx={{
                        fontSize: "12px",
                        m: 0.3,
                        ...(variant === "outlined" ? { borderRadius: 1 } : {}),
                    }}
                />
            ))}
        </Box>
    );
}
