import Box from "@mui/material/Box";
import type { Theme } from "@mui/material/styles";
import React from "react";

import type { ExplorerIcon } from "../types";

interface EntityIconProps {
    icon: ExplorerIcon;
    /** Small, in the top left corner. */
    superscript?: ExplorerIcon;
    /** Small, in the bottom right corner. */
    subscript?: ExplorerIcon;
}

export function EntityIcon({
    icon: Icon,
    superscript: Superscript,
    subscript: Subscript,
}: EntityIconProps) {
    return (
        <Box
            sx={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                backgroundColor: "grey.200",
                borderRadius: "50%",
                padding: 0.5,
            }}>
            <Icon sx={{ color: "icon.main", fontSize: 24 }} />
            {Superscript ? <Superscript sx={getSuperscriptSx} /> : null}
            {Subscript ? <Subscript sx={getSubscriptSx} /> : null}
        </Box>
    );
}

function getSuperscriptSx(theme: Theme) {
    return { ...getSmallIconSx(theme), top: "-5px", left: "-5px" };
}

function getSubscriptSx(theme: Theme) {
    return { ...getSmallIconSx(theme), top: "15px", left: "15px" };
}

function getSmallIconSx(theme: Theme) {
    return {
        position: "absolute" as const,
        padding: theme.spacing(0.25),
        border: `1px solid ${theme.palette.border.main}`,
        borderRadius: "17px",
        background: theme.palette.background.paper,
        boxShadow: theme.shadows[1],
        color: "icon.main",
        fontSize: "8pt",
    };
}
