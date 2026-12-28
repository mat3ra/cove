import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import React, { ReactNode } from "react";

import type { SearchDraft, SearchType } from "../hooks/useSearchDraft";
import type { ExplorerSearch } from "../types";
import { toBuilderField } from "./fields";
import { ProSearchEditor } from "./ProSearchEditor";
import { SearchQueryBuilder } from "./query-builder/SearchQueryBuilder";

/** What both editors, and all that opens them, get. */
export interface SearchEditorProps {
    entityName: string;
    options: ExplorerSearch;
}

interface SearchCardProps extends SearchEditorProps {
    draft: SearchDraft;
    title?: string;
    nameField?: ReactNode;
    /** The buttons. */
    children: ReactNode;
}

export function SearchCard({
    entityName,
    options,
    draft,
    title,
    nameField,
    children,
}: SearchCardProps) {
    const { type, setType, query, setQuery, proQuery, setProQuery } = draft;

    return (
        <Card sx={{ width: 700, maxWidth: "100%" }} id="advanced-search-editor">
            <CardContent>
                {title ? (
                    <Typography variant="h6" gutterBottom>
                        {title}
                    </Typography>
                ) : null}

                <Stack direction="row" spacing={4} sx={{ justifyContent: "space-between" }}>
                    {nameField}
                    <ToggleButtonGroup
                        value={type}
                        onChange={(_event, newType: SearchType | null) => {
                            if (newType) {
                                setType(newType);
                            }
                        }}
                        size="small"
                        exclusive
                        aria-label="Search type">
                        <ToggleButton
                            id="advanced-search-type-advanced"
                            value="advancedSearch"
                            sx={{ minWidth: 100 }}>
                            Advanced
                        </ToggleButton>
                        <ToggleButton
                            id="advanced-search-type-pro"
                            value="proSearch"
                            sx={{ minWidth: 100 }}>
                            Pro
                        </ToggleButton>
                    </ToggleButtonGroup>
                </Stack>

                {type === "advancedSearch" ? (
                    <Stack sx={{ my: 2 }}>
                        <SearchQueryBuilder
                            query={query}
                            fields={options.fields.map(toBuilderField)}
                            onChange={setQuery}
                        />
                    </Stack>
                ) : (
                    <ProSearchEditor
                        entityName={entityName}
                        jsonSchema={options.jsonSchema}
                        text={proQuery}
                        onChange={setProQuery}
                    />
                )}

                <Stack id={`${type}-controls`} direction="row" spacing={1}>
                    {children}
                </Stack>
            </CardContent>
        </Card>
    );
}
