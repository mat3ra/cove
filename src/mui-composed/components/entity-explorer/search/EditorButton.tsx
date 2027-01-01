import Button, { type ButtonProps } from "@mui/material/Button";
import React from "react";

export function EditorButton(props: ButtonProps) {
    return <Button color="inherit" size="small" {...props} />;
}
