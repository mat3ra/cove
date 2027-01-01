import Check from "@mui/icons-material/Check";
import React from "react";

export function CheckCell({ isChecked }: { isChecked?: boolean }) {
    return isChecked ? <Check /> : <div />;
}
