import BookmarkAddIcon from "@mui/icons-material/BookmarkAdd";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import Button from "@mui/material/Button";
import React from "react";

import { useSearchDraft } from "../hooks/useSearchDraft";
import type { AdvancedSearch } from "../types";
import { EditorButton } from "./EditorButton";
import { type SearchEditorProps, SearchCard } from "./SearchCard";

export interface NewSearchEditorProps extends SearchEditorProps {
    onClose: () => void;
    /** The applied search. */
    search?: AdvancedSearch;
    /** Undefined clears it. */
    onApply: (search?: AdvancedSearch) => void;
    /** Without it there is no "Save search" button. */
    onSave?: (search: AdvancedSearch) => void;
}

export function NewSearchEditor({
    entityName,
    options,
    search,
    onClose,
    onApply,
    onSave,
}: NewSearchEditorProps) {
    const draft = useSearchDraft(options, search);
    const { type } = draft;

    return (
        <SearchCard entityName={entityName} options={options} draft={draft}>
            <Button
                id={`${type}-search-button-submit`}
                variant="contained"
                size="small"
                onClick={() => {
                    const newSearch = draft.read();

                    if (newSearch) {
                        onApply(newSearch);
                        onClose();
                    }
                }}>
                Apply
            </Button>
            <EditorButton
                id={`${type}-search-button-clear`}
                startIcon={<CleaningServicesIcon />}
                onClick={() => {
                    draft.reset();
                    onApply(undefined);
                }}>
                Clear
            </EditorButton>
            {onSave ? (
                <EditorButton
                    id={`${type}-search-button-save`}
                    startIcon={<BookmarkAddIcon />}
                    onClick={() => {
                        const newSearch = draft.read();

                        if (newSearch) {
                            onSave(newSearch);
                            onClose();
                        }
                    }}>
                    Save search
                </EditorButton>
            ) : null}
        </SearchCard>
    );
}
