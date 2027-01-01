import Box from "@mui/material/Box";
import React, { type ReactNode } from "react";

/// Not "auto": the grid would measure the panel while the viewer still lays out, and a large document
/// makes Chromium throw "ResizeObserver loop completed with undelivered notifications".
const ROW_DETAILS_HEIGHT = 420;

export const getRowDetailsHeight = () => ROW_DETAILS_HEIGHT;

/** The panel below an expanded row. */
export function RowDetails({ id, children }: { id: string; children: ReactNode }) {
    return (
        <Box data-tid={`json-viewer-${id}`} sx={{ height: "100%", minHeight: 0, overflow: "auto" }}>
            {children}
        </Box>
    );
}
