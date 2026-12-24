import KeyboardArrowDown from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUp from "@mui/icons-material/KeyboardArrowUp";
import Visibility from "@mui/icons-material/Visibility";

import type { ExplorerAction } from "../types";

export const openAction: ExplorerAction = {
    id: "open",
    label: "Open",
    icon: Visibility,
    run: ([row], { open }) => open(row.id),
};

export const expandAction: ExplorerAction = {
    id: "expand",
    label: "Expand",
    icon: KeyboardArrowDown,
    appliesTo: "entities",
    run: (rows, { expand }) => expand(rows.map(({ id }) => id)),
};

export const collapseAction: ExplorerAction = {
    id: "collapse",
    label: "Collapse",
    icon: KeyboardArrowUp,
    appliesTo: "entities",
    run: (rows, { collapse }) => collapse(rows.map(({ id }) => id)),
};
