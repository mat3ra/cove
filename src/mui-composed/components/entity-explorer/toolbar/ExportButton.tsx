import FileDownload from "@mui/icons-material/FileDownload";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Tooltip from "@mui/material/Tooltip";
import { ExportCsv, ExportExcel, ExportPrint } from "@mui/x-data-grid-premium";
import React, { useState } from "react";

export function ExportButton() {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const close = () => setAnchor(null);

    return (
        <>
            <Tooltip title="Export">
                <Button
                    aria-label="Export"
                    aria-haspopup="menu"
                    aria-expanded={Boolean(anchor)}
                    size="small"
                    startIcon={<FileDownload />}
                    onClick={(event) => setAnchor(event.currentTarget)}
                />
            </Tooltip>
            <Menu
                open={Boolean(anchor)}
                anchorEl={anchor}
                onClose={close}
                sx={{ ".MuiMenuItem-root": { color: "text.primary" } }}>
                <ExportCsv render={<MenuItem />} onClick={close}>
                    Download as CSV
                </ExportCsv>
                <ExportExcel render={<MenuItem />} onClick={close}>
                    Download as Excel
                </ExportExcel>
                <ExportPrint render={<MenuItem />} onClick={close}>
                    Print
                </ExportPrint>
            </Menu>
        </>
    );
}
