import Box from "@mui/material/Box";
import React from "react";

export function CodeLine({ children }: { children: string }) {
    return <Box sx={{ fontFamily: "monospace", px: 1.5, py: 1 }}>{children}</Box>;
}
