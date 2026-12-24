import CircularProgress from "@mui/material/CircularProgress";
import { useTheme } from "@mui/material/styles";
import React from "react";

import type { ExplorerIcon } from "../types";

interface ToolIconProps {
    icon: ExplorerIcon;
    isRunning: boolean;
}

export function ToolIcon({ icon: Icon, isRunning }: ToolIconProps) {
    const { iconDefaultFontSize } = useTheme();

    return isRunning ? <CircularProgress color="inherit" size={iconDefaultFontSize} /> : <Icon />;
}
