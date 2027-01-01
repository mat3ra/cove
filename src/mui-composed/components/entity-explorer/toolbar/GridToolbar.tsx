import ViewColumn from "@mui/icons-material/ViewColumn";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import { ColumnsPanelTrigger, Toolbar } from "@mui/x-data-grid-premium";
import React from "react";

import { ToolIcon } from "../common/ToolIcon";
import { useGridActions } from "../hooks/useGridActions";
import { ExportButton } from "./ExportButton";
import { SelectionActions } from "./SelectionActions";

/** The line above the column headers: the columns' settings and the actions of the selection. */
export function GridToolbar() {
    const { settingsActions } = useGridActions();

    return (
        <Toolbar id="datagrid-toolbar">
            <Box sx={{ width: "100%", height: "35px", display: "flex" }}>
                <Box sx={{ display: "flex" }} className="toolbarTools">
                    <Tooltip title="Columns">
                        <ColumnsPanelTrigger
                            aria-label="Select columns"
                            data-tid="explorer-toolbar-visible-columns"
                            size="small"
                            startIcon={<ViewColumn />}
                        />
                    </Tooltip>
                    <ExportButton />
                    {settingsActions.map(({ id, label, icon, isRunning, run }) => (
                        <Tooltip key={id} title={label}>
                            <span>
                                <Button
                                    data-test={id}
                                    aria-label={label}
                                    disabled={isRunning}
                                    onClick={() => run()}>
                                    <ToolIcon icon={icon} isRunning={isRunning} />
                                </Button>
                            </span>
                        </Tooltip>
                    ))}
                </Box>
                <SelectionActions />
            </Box>
        </Toolbar>
    );
}
