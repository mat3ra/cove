import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";
import React from "react";

interface TabPanelProps {
    value: number;
    activeValue: number;
    id?: string;
    className?: string;
    sx?: SxProps<Theme>;
    children?: React.ReactNode;
}

/**
 * The content of one tab of a `TabsMenu`: rendered only while its tab is active, as `@mui/lab`'s
 * `TabPanel` did.
 */
export default function TabPanel({
    value,
    activeValue,
    id,
    className,
    sx,
    children,
}: TabPanelProps) {
    const isActive = value === activeValue;
    return (
        <Box
            role="tabpanel"
            id={id}
            className={className}
            hidden={!isActive}
            sx={[{ p: 3 }, ...(Array.isArray(sx) ? sx : [sx])]}>
            {isActive ? children : null}
        </Box>
    );
}
