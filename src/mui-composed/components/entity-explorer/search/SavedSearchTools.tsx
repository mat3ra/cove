import React, { useState } from "react";

import type { ExplorerSavedSearches } from "../types";
import { ActiveSearch } from "./ActiveSearch";
import { DeleteSearchDialog } from "./DeleteSearchDialog";
import { SavedSearchesMenu } from "./SavedSearchesMenu";
import type { SearchEditorProps } from "./SearchCard";

interface SavedSearchToolsProps extends SearchEditorProps {
    savedSearches: ExplorerSavedSearches;
    activeIds: string[];
    onChange: (activeIds: string[]) => void;
}

export function SavedSearchTools({
    savedSearches: { items, onUpdate, onRemove },
    activeIds,
    onChange,
    ...editorProps
}: SavedSearchToolsProps) {
    const [deletedId, setDeletedId] = useState<string>();
    const searches = items.filter((search) => search.type !== "quickSearch");
    const deletedSearch = searches.find(({ id }) => id === deletedId);

    return (
        <>
            {searches.length ? (
                <SavedSearchesMenu
                    searches={searches}
                    onSelect={(id) => onChange([...new Set([...activeIds, id])])}
                    onDelete={setDeletedId}
                />
            ) : null}
            {searches
                .filter(({ id }) => activeIds.includes(id))
                .map((search) => (
                    <ActiveSearch
                        key={search.id}
                        search={search}
                        onUpdate={onUpdate}
                        onDelete={() => setDeletedId(search.id)}
                        onTurnOff={() => onChange(activeIds.filter((id) => id !== search.id))}
                        {...editorProps}
                    />
                ))}
            {deletedSearch ? (
                <DeleteSearchDialog
                    name={deletedSearch.name}
                    onClose={() => setDeletedId(undefined)}
                    onSubmit={() => onRemove(deletedSearch.id)}
                />
            ) : null}
        </>
    );
}
