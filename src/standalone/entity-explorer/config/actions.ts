import ContentCopy from "@mui/icons-material/ContentCopy";
import Delete from "@mui/icons-material/Delete";
import FolderDelete from "@mui/icons-material/FolderDelete";

import {
    type ExplorerAction,
    collapseAction,
    expandAction,
    openAction,
} from "../../../mui-composed/components/entity-explorer";
import type { Material, MaterialSet } from "../server/materials";
import type { MaterialServer } from "../server/MaterialServer";

export function getActions(server: MaterialServer): ExplorerAction<Material, MaterialSet>[] {
    return [
        openAction,
        {
            id: "copy",
            label: "Copy",
            icon: ContentCopy,
            places: ["menu", "row", "selection"],
            appliesTo: "entities",
            run: async (rows, { reload }) => {
                await server.copy(rows.map(({ id }) => id));
                reload();
            },
        },
        expandAction,
        collapseAction,
        {
            id: "remove",
            label: "Delete",
            icon: Delete,
            places: ["menu", "selection"],
            run: async (rows, { reload }) => {
                await server.remove(rows.map(({ id }) => id));
                reload();
            },
        },
        {
            id: "removeSet",
            label: "Delete set",
            icon: FolderDelete,
            appliesTo: "sets",
            run: async ([{ id }], { reload }) => {
                await server.removeSet(id);
                reload();
            },
        },
    ];
}
