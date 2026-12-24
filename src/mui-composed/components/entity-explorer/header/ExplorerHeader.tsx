import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import React from "react";

import { type ToolButtonProps, ToolButton } from "../common/ToolButton";
import { AdvancedSearchTools } from "../search/AdvancedSearchTools";
import { QuickSearch } from "../search/quick-search/QuickSearch";
import type {
    ExplorerFilter,
    ExplorerSavedSearches,
    ExplorerSearch,
    ExplorerState,
} from "../types";
import { FilterButtons } from "./FilterButtons";
import { type ToolItem, ToolButtons } from "./ToolButtons";

interface ExplorerHeaderProps {
    entityName: string;
    state: ExplorerState;
    onChange: (changes: Partial<ExplorerState>) => void;
    filters: ExplorerFilter[];
    search?: ExplorerSearch;
    savedSearches?: ExplorerSavedSearches;
    tools: ToolItem[];
    /** The "Select" button of a choice. */
    select?: ToolButtonProps;
}

const GROUP_SX = { gap: 1, flexWrap: "wrap", alignItems: "center", flexGrow: 1 };

/** The line above the grid: the search and the filters on the left, the tools on the right. */
export function ExplorerHeader({
    entityName,
    state,
    onChange,
    filters,
    search,
    savedSearches,
    tools,
    select,
}: ExplorerHeaderProps) {
    return (
        <Box
            className="ExplorerHeaderToolbarBox"
            sx={{ py: 1.5, px: 2, gap: 1, display: "flex", flexWrap: "wrap" }}>
            <Stack direction="row" sx={{ ...GROUP_SX, minHeight: 48 }}>
                <QuickSearch
                    text={state.searchText}
                    onChange={(searchText) => onChange({ searchText })}
                    savedSearches={savedSearches}
                />
                <FilterButtons
                    filters={filters}
                    activeIds={state.filterIds}
                    onChange={(filterIds) => onChange({ filterIds })}
                />
                {search ? (
                    <AdvancedSearchTools
                        entityName={entityName}
                        options={search}
                        state={state}
                        onChange={onChange}
                        savedSearches={savedSearches}
                    />
                ) : null}
            </Stack>
            <Stack direction="row" sx={{ ...GROUP_SX, justifyContent: "flex-end" }}>
                <ToolButtons tools={tools} />
                {select ? <ToolButton {...select} /> : null}
            </Stack>
        </Box>
    );
}
