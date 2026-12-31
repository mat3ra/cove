import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import React, { type ReactNode, useCallback, useMemo, useState } from "react";

import {
    type ExplorerColumnSettings,
    EntityExplorer,
    EntityExplorerFixed,
    EntityExplorerPreview,
    EntityExplorerSelect,
} from "../../../mui-composed/components/entity-explorer";
import { getActions } from "../config/actions";
import { COLUMNS, FIXED_COLUMNS, PREVIEW_COLUMNS } from "../config/columns";
import { FILTERS, SEARCH } from "../config/search";
import { getTools } from "../config/tools";
import { useMaterialExplorer } from "../hooks/useMaterialExplorer";
import type { Material } from "../server/materials";
import type { MaterialServer } from "../server/MaterialServer";

const PREVIEW_ROW_COUNT = 5;

export type ExplorerMode = "full" | "select" | "select-sets" | "fixed" | "preview";

interface MaterialExplorerProps {
    server: MaterialServer;
    /** Which of the explorers to show. */
    mode: ExplorerMode;
    /** Tells in words what the explorer has reported. */
    onEvent: (event: string) => void;
}

/** What an app writes to have an explorer of its entities. */
export function MaterialExplorer({ server, mode, onEvent }: MaterialExplorerProps) {
    const [savedColumns, setSavedColumns] = useState<ExplorerColumnSettings["saved"]>();
    const {
        rows,
        count,
        isLoading,
        onReload,
        state,
        onStateChange,
        savedSearches,
        setId,
        openSet,
        lastRequest,
    } = useMaterialExplorer(server);

    const loadDetails = useCallback((id: string) => server.show(id), [server]);
    const path = useMemo(() => server.getPath(setId), [server, setId]);
    const sets = { path, onOpen: openSet };
    const open = ({ name }: Material) => onEvent(`Opened: ${name}`);

    const listProps = { entityName: "Material", rows, isLoading };
    const pageProps = { ...listProps, count, state, onStateChange };
    const searchProps = {
        ...pageProps,
        columns: COLUMNS,
        filters: FILTERS,
        search: SEARCH,
        savedSearches,
        loadDetails,
        columnSettings: {
            saved: savedColumns,
            onSave: async (columns: ExplorerColumnSettings["saved"]) => {
                await server.change();
                setSavedColumns(columns);
                onEvent("Saved the columns");
            },
            onReset: async () => {
                await server.change();
                setSavedColumns(undefined);
            },
        },
    };

    const selectProps = {
        ...searchProps,
        sets,
        onSelect: (ids: string[]) => onEvent(`Selected: ${ids.join(", ")}`),
    };

    const explorers: Record<ExplorerMode, ReactNode> = {
        full: (
            <EntityExplorer
                {...searchProps}
                onReload={onReload}
                actions={getActions(server)}
                tools={getTools(server, setId)}
                sets={{
                    ...sets,
                    onCreate: (name) => server.createSet(name, setId),
                    onMove: (ids, targetId) => server.move(ids, targetId),
                }}
                onOpen={open}
            />
        ),
        select: <EntityExplorerSelect {...selectProps} />,
        "select-sets": <EntityExplorerSelect {...selectProps} selects="sets" />,
        fixed: (
            <EntityExplorerFixed {...pageProps} columns={FIXED_COLUMNS} sets={sets} onOpen={open} />
        ),
        preview: (
            <EntityExplorerPreview
                {...listProps}
                columns={PREVIEW_COLUMNS}
                rowCount={PREVIEW_ROW_COUNT}
                onOpen={open}
                onOpenSet={({ name }) => onEvent(`Opened the set: ${name}`)}
            />
        ),
    };

    return (
        <>
            <Box sx={{ height: 680, display: "flex" }}>{explorers[mode]}</Box>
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
