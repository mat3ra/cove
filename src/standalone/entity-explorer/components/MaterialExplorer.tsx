import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import React, { useMemo, useState } from "react";

import {
    type ExplorerColumnSettings,
    EntityExplorer,
    EntityExplorerPreview,
} from "../../../mui-composed/components/entity-explorer";
import { getActions } from "../config/actions";
import { COLUMNS, PREVIEW_COLUMNS } from "../config/columns";
import { FILTERS, SEARCH } from "../config/search";
import { getTools } from "../config/tools";
import { useMaterialExplorer } from "../hooks/useMaterialExplorer";
import type { Material } from "../server/materials";
import type { MaterialServer } from "../server/MaterialServer";

const PREVIEW_ROW_COUNT = 5;

/** The columns, and nothing to change them or the rows with. */
const FIXED_MODE_PROPS = {
    fixedColumns: ["name", "createdAt"],
    disableToolbar: true,
    disableActions: true,
};

export type ExplorerMode = "full" | "select" | "fixed" | "preview";

interface MaterialExplorerProps {
    server: MaterialServer;
    mode: ExplorerMode;
    /** Tells in words what the explorer has reported. */
    onEvent: (event: string) => void;
}

/** What an app writes to have an explorer of its entities. */
export function MaterialExplorer({ server, mode, onEvent }: MaterialExplorerProps) {
    const [savedColumns, setSavedColumns] = useState<ExplorerColumnSettings["saved"]>();
    const { setId, openSet, lastRequest, ...explorer } = useMaterialExplorer(server);

    const path = useMemo(() => server.getPath(setId), [server, setId]);
    const open = ({ name }: Material) => onEvent(`Opened: ${name}`);

    return (
        <>
            <Box sx={{ height: 680, display: "flex" }}>
                {mode === "preview" ? (
                    <EntityExplorerPreview
                        entityName="Material"
                        rows={explorer.rows}
                        isLoading={explorer.isLoading}
                        columns={PREVIEW_COLUMNS}
                        rowCount={PREVIEW_ROW_COUNT}
                        onOpen={open}
                    />
                ) : (
                    <EntityExplorer
                        // The saved columns are read when the explorer mounts.
                        key={mode}
                        entityName="Material"
                        {...explorer}
                        columns={COLUMNS}
                        actions={getActions(server)}
                        tools={mode === "full" ? getTools(server, setId) : undefined}
                        filters={FILTERS}
                        search={SEARCH}
                        columnSettings={{
                            saved: savedColumns,
                            onSave: async (columns) => {
                                await server.change();
                                setSavedColumns(columns);
                                onEvent("Saved the columns");
                            },
                            onReset: async () => {
                                await server.change();
                                setSavedColumns(undefined);
                            },
                        }}
                        sets={{
                            path,
                            onOpen: openSet,
                            ...(mode === "full"
                                ? {
                                      onCreate: (name) => server.createSet(name, setId),
                                      onMove: (ids, targetId) => server.move(ids, targetId),
                                  }
                                : {}),
                        }}
                        onOpen={open}
                        onSelect={
                            mode === "select"
                                ? (ids) => onEvent(`Selected: ${ids.join(", ")}`)
                                : undefined
                        }
                        {...(mode === "fixed" ? FIXED_MODE_PROPS : {})}
                    />
                )}
            </Box>
            <Typography
                id="last-request"
                variant="caption"
                component="pre"
                color="text.secondary"
                sx={{ mt: 2, mb: 0, whiteSpace: "pre-wrap" }}>
                {lastRequest}
            </Typography>
        </>
    );
}
