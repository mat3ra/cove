import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import pluralize from "pluralize";
import React from "react";

import { ToolButton } from "../common/ToolButton";
import { useGridActions } from "../hooks/useGridActions";
import { ToolbarActions } from "./ToolbarActions";

export function SelectionActions() {
    const { entityName, selectedCount, selectionActions } = useGridActions();

    if (!selectedCount) {
        return null;
    }

    return (
        <Box sx={{ width: "100%", display: "flex", alignItems: "center", overflow: "hidden" }}>
            <Divider orientation="vertical" sx={{ ml: 1, mr: 2 }} />
            <Typography variant="body2" sx={{ color: "text.primary", textWrap: "nowrap", mr: 1.5 }}>
                {pluralize(entityName, selectedCount, true)}
            </Typography>
            <ToolbarActions
                actions={selectionActions.map((item) => ({
                    id: item.id,
                    component: <ToolButton item={item} variant="text" />,
                }))}
            />
        </Box>
    );
}
