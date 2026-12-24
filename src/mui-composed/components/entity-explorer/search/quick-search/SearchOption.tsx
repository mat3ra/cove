import Box from "@mui/material/Box";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import React, { MouseEvent, ReactElement, ReactNode } from "react";

interface SearchOptionProps {
    id: string;
    icon?: ReactElement;
    endIcon?: ReactElement;
    onClick: (event: MouseEvent<HTMLLIElement>) => void;
    children: ReactNode;
}

// A plain <li>, not a MenuItem: MUI 9 MenuItem throws outside Menu/MenuList, and the
// Autocomplete listbox is neither.
export function SearchOption({ id, icon, endIcon, onClick, children }: SearchOptionProps) {
    return (
        <Box
            component="li"
            id={id}
            onClick={onClick}
            sx={{
                display: "flex",
                alignItems: "center",
                px: 2,
                py: 0.75,
                cursor: "pointer",
                "&:hover": { backgroundColor: "action.hover" },
            }}>
            {icon ? <ListItemIcon>{icon}</ListItemIcon> : null}
            <ListItemText
                className="DropdownItemText"
                slotProps={{ primary: { variant: "caption", color: "textPrimary" } }}>
                {children}
            </ListItemText>
            {endIcon}
        </Box>
    );
}
