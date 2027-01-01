import Add from "@mui/icons-material/Add";
import FileUpload from "@mui/icons-material/FileUpload";
import Public from "@mui/icons-material/Public";

import type {
    ExplorerTool,
    ExplorerToolOptions,
} from "../../../mui-composed/components/entity-explorer";
import type { Material, MaterialSet } from "../server/materials";
import type { MaterialServer } from "../server/MaterialServer";

const IMPORT_MENU = { id: "import-menu", label: "Import" };

export function getTools(
    server: MaterialServer,
    setId?: string,
): ExplorerTool<Material, MaterialSet>[] {
    /** A tool that adds a material with this name to the open set. */
    const adds = (
        name: string,
        options: ExplorerToolOptions,
    ): ExplorerTool<Material, MaterialSet> => ({
        ...options,
        run: async ({ reload }) => {
            await server.create(name, setId);
            reload();
        },
    });

    return [
        adds("Uploaded material", {
            id: "upload",
            label: "Upload",
            icon: FileUpload,
            menu: IMPORT_MENU,
        }),
        adds("Imported material", {
            id: "importPublic",
            label: "From public data",
            icon: Public,
            menu: IMPORT_MENU,
        }),
        adds("New material", { id: "create", label: "Create", icon: Add }),
    ];
}
