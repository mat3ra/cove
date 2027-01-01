import Typography from "@mui/material/Typography";
import React from "react";

export function TextCell({ text }: { text?: string }) {
    return (
        <Typography variant="body2" noWrap sx={{ color: "text.primary" }}>
            {text}
        </Typography>
    );
}
