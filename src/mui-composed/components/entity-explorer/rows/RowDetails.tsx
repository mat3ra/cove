import Box from "@mui/material/Box";
import React from "react";

import JSONViewer from "../../../../other/object-viewer/json-viewer";

/// Not "auto": the grid would measure the panel while the viewer still lays out, and a large document
/// makes Chromium throw "ResizeObserver loop completed with undelivered notifications".
const ROW_DETAILS_HEIGHT = 420;

export const getRowDetailsHeight = () => ROW_DETAILS_HEIGHT;

/** The document of an expanded row, as JSON. */
export function RowDetails({ id, entity }: { id: string; entity: object }) {
    return (
        <Box data-tid={`json-viewer-${id}`} sx={{ height: "100%", minHeight: 0, overflow: "auto" }}>
            <JSONViewer src={entity} onUpdate={() => undefined} />
        </Box>
    );
}
