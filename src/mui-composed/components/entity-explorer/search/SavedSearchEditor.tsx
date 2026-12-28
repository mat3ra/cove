import BookmarkAddIcon from "@mui/icons-material/BookmarkAdd";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import TextField from "@mui/material/TextField";
import React, { useState } from "react";

import { useSearchDraft } from "../hooks/useSearchDraft";
import type { SavedAdvancedSearch } from "../types";
import { EditorButton } from "./EditorButton";
import { type SearchEditorProps, SearchCard } from "./SearchCard";

interface SavedSearchEditorProps extends SearchEditorProps {
    onClose: () => void;
    savedSearch: SavedAdvancedSearch;
    onUpdate: (search: SavedAdvancedSearch) => Promise<void>;
    onDelete: () => void;
}

export function SavedSearchEditor({
    entityName,
    options,
    savedSearch,
    onClose,
    onUpdate,
    onDelete,
}: SavedSearchEditorProps) {
    const { id } = savedSearch;
    const [name, setName] = useState(savedSearch.name);
    const draft = useSearchDraft(options, savedSearch);
    const { type } = draft;

    return (
        <SearchCard
            entityName={entityName}
            options={options}
            draft={draft}
            title="Edit saved search"
            nameField={
                <TextField
                    label="Name"
                    size="small"
                    fullWidth
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                />
            }>
            <EditorButton
                id={`${type}-button-save`}
                startIcon={<BookmarkAddIcon />}
                onClick={async () => {
                    const search = draft.read();

                    if (search) {
                        await onUpdate({ ...search, id, name: name || id });
                        onClose();
                    }
                }}>
                Update search
            </EditorButton>
            <EditorButton
                id={`${type}-button-cancel`}
                startIcon={<CleaningServicesIcon />}
                onClick={() => draft.reset(savedSearch)}>
                Reset
            </EditorButton>
            <EditorButton
                id={`${type}-button-delete`}
                startIcon={<BookmarkAddIcon />}
                onClick={onDelete}>
                Delete
            </EditorButton>
        </SearchCard>
    );
}
