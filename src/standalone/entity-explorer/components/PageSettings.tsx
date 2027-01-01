import FormControlLabel from "@mui/material/FormControlLabel";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import React from "react";

import type { ExplorerMode } from "./MaterialExplorer";

interface PageSettingsProps {
    mode: ExplorerMode;
    onModeChange: (mode: ExplorerMode) => void;
    isSlow: boolean;
    onSlowChange: (isSlow: boolean) => void;
    isFailing: boolean;
    onFailingChange: (isFailing: boolean) => void;
    /** What the explorer has told the page last. */
    lastEvent: string;
}

export function PageSettings({
    mode,
    onModeChange,
    isSlow,
    onSlowChange,
    isFailing,
    onFailingChange,
    lastEvent,
}: PageSettingsProps) {
    return (
        <Stack direction="row" spacing={2} sx={{ alignItems: "center", mb: 2 }}>
            <ToggleButtonGroup
                size="small"
                exclusive
                value={mode}
                aria-label="Mode"
                onChange={(_event, newMode: ExplorerMode | null) => {
                    if (newMode) {
                        onModeChange(newMode);
                    }
                }}>
                <ToggleButton value="full">Full</ToggleButton>
                <ToggleButton value="select">Select</ToggleButton>
                <ToggleButton value="select-sets">Select sets</ToggleButton>
                <ToggleButton value="fixed">Fixed</ToggleButton>
                <ToggleButton value="preview">Preview</ToggleButton>
            </ToggleButtonGroup>
            <FormControlLabel
                label="Slow server"
                control={
                    <Switch
                        id="slow-server"
                        checked={isSlow}
                        onChange={(_event, checked) => onSlowChange(checked)}
                    />
                }
            />
            <FormControlLabel
                label="Changes fail"
                control={
                    <Switch
                        id="failing-server"
                        checked={isFailing}
                        onChange={(_event, checked) => onFailingChange(checked)}
                    />
                }
            />
            <Typography id="last-event" variant="body2" color="text.secondary">
                {lastEvent}
            </Typography>
        </Stack>
    );
}
