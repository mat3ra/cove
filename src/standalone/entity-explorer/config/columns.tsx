import Folder from "@mui/icons-material/Folder";
import React from "react";

import {
    type ExplorerColumn,
    CheckCell,
    ChipsCell,
    LabelCell,
    nameColumn,
} from "../../../mui-composed/components/entity-explorer";
import type { Material, MaterialSet } from "../server/materials";

export const COLUMNS: ExplorerColumn<Material, MaterialSet>[] = [
    {
        ...nameColumn,
        set: {
            value: ({ name }) => name,
            render: ({ name }) => (
                <>
                    <Folder fontSize="small" color="action" sx={{ mr: 1 }} />
                    {name}
                </>
            ),
        },
    },
    { id: "formula", title: "Formula", value: ({ formula }) => formula },
    {
        id: "tags",
        title: "Tags",
        value: ({ tags }) => tags.join(", "),
        render: ({ tags }) => <ChipsCell items={tags} />,
    },
    {
        id: "status",
        title: "Status",
        pinned: "right",
        value: ({ isDraft }) => (isDraft ? "draft" : "ready"),
        render: ({ isDraft }) => (
            <LabelCell
                text={isDraft ? "draft" : "ready"}
                description={isDraft ? "Not saved yet" : "Ready to be used"}
                color={isDraft ? "default" : "success"}
            />
        ),
    },
    {
        id: "isPublic",
        title: "Public",
        value: ({ isPublic }) => (isPublic ? "yes" : ""),
        render: ({ isPublic }) => <CheckCell isChecked={isPublic} />,
    },
    {
        id: "createdAt",
        title: "Created",
        sortBy: "createdAt",
        value: ({ createdAt }) => createdAt.slice(0, 10),
    },
    { id: "id", title: "ID", isHidden: true, value: ({ id }) => id },
];

export const PREVIEW_COLUMNS = COLUMNS.slice(0, 3).map((column) => ({ ...column, flex: 1 }));

export const FIXED_COLUMNS = COLUMNS.filter(({ id }) => ["name", "createdAt"].includes(id));
