import Chip from "@mui/material/Chip";
import React, { useState } from "react";

import type { SavedAdvancedSearch } from "../types";
import { SavedSearchEditor } from "./SavedSearchEditor";
import type { SearchEditorProps } from "./SearchCard";
import { SearchPopover } from "./SearchPopover";

interface ActiveSearchProps extends SearchEditorProps {
    search: SavedAdvancedSearch;
    onUpdate: (search: SavedAdvancedSearch) => Promise<void>;
    onDelete: () => void;
    onTurnOff: () => void;
}

export function ActiveSearch({ search, onTurnOff, ...editorProps }: ActiveSearchProps) {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const close = () => setAnchor(null);

    return (
        <>
            <Chip
                id={search.id}
                className="active-advanced-search-chip"
                data-tid={search.name}
                label={search.name}
                clickable
                onClick={(event) => setAnchor(event.currentTarget)}
                onDelete={onTurnOff}
                sx={{ fontSize: "inherit" }}
            />
            <SearchPopover anchorEl={anchor} onClose={close}>
                <SavedSearchEditor savedSearch={search} onClose={close} {...editorProps} />
            </SearchPopover>
        </>
    );
}
