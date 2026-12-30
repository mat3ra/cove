import FolderOutlined from "@mui/icons-material/FolderOutlined";
import React from "react";

import { EntityIcon } from "../cells/EntityIcon";
import type { ExplorerCell, ExplorerColumn } from "../types";

/** The first column of an explorer: `render` gives the entity's icon, a set has a folder. */
export function iconColumn<Entity>(
    render: NonNullable<ExplorerCell<Entity>["render"]>,
): ExplorerColumn<Entity> {
    const renderFolder = () => <EntityIcon icon={FolderOutlined} />;

    return {
        id: "entityIcon",
        title: "Icon",
        hideable: false,
        pinned: "left",
        disableColumnMenu: true,
        renderHeader: () => null,
        align: "center",
        minWidth: 60,
        maxWidth: 60,
        render,
        set: { render: renderFolder },
        back: { render: renderFolder },
    };
}

export const nameColumn: ExplorerColumn<{ name?: string }> = {
    id: "name",
    title: "Name",
    hideable: false,
    pinned: "left",
    sortBy: "name",
    fields: ["name"],
    cellClassName: "border-right",
    headerClassName: "border-right",
    value: ({ name }) => name,
    set: { value: ({ name }) => name },
    back: { value: () => ".." },
};
