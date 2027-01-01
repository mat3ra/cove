import Popover, { type PopoverProps } from "@mui/material/Popover";
import React from "react";

type SearchPopoverProps = Pick<PopoverProps, "anchorEl" | "children"> & { onClose: () => void };

export function SearchPopover({ anchorEl, onClose, children }: SearchPopoverProps) {
    return (
        <Popover
            sx={{ zIndex: 1300 }}
            open={Boolean(anchorEl)}
            anchorEl={anchorEl}
            onClose={onClose}
            anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            transformOrigin={{ vertical: "top", horizontal: "center" }}>
            {children}
        </Popover>
    );
}
