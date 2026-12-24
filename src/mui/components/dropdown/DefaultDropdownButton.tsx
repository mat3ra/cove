/* eslint-disable react/jsx-props-no-spreading */
import Button, { ButtonProps } from "@mui/material/Button";
import React from "react";

import IconByName from "../icon/IconByName";

export interface DefaultDropdownButtonProps extends ButtonProps {
    fullWidth: boolean;
}

export function DefaultDropdownButton({
    children = "Button",
    fullWidth = false,
    ...otherProps
}: DefaultDropdownButtonProps) {
    return (
        <Button
            sx={(theme) => ({
                textTransform: "none",
                justifyContent: "space-between",
                display: "flex",
                flexDirection: "row",
                minWidth: theme.inputMinWidth,
                color: theme.palette.text.secondary,
                ...(fullWidth ? { width: "100%" } : {}),
            })}
            aria-controls="customized-menu"
            aria-haspopup="true"
            variant="outlined"
            size="small"
            endIcon={<IconByName name="shapes.arrow.dropdown" color="action" />}
            {...otherProps}>
            {children}
        </Button>
    );
}

export default DefaultDropdownButton;
