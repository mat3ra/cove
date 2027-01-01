import React, { useState } from "react";

import type { AdvancedSearch, ExplorerSavedSearches, ExplorerState } from "../types";
import { NewSearchButton } from "./NewSearchButton";
import { SavedSearchTools } from "./SavedSearchTools";
import { SaveSearchDialog } from "./SaveSearchDialog";
import type { SearchEditorProps } from "./SearchCard";

interface AdvancedSearchToolsProps extends SearchEditorProps {
    state: Pick<ExplorerState, "advancedSearch" | "savedSearchIds">;
    onChange: (changes: Partial<ExplorerState>) => void;
    savedSearches?: ExplorerSavedSearches;
}

/** The saved searches to choose from, the ones that are on, and the editor of a new one. */
export function AdvancedSearchTools({
    entityName,
    options,
    state: { advancedSearch, savedSearchIds },
    onChange,
    savedSearches,
}: AdvancedSearchToolsProps) {
    /** The new search that gets a name. */
    const [unnamedSearch, setUnnamedSearch] = useState<AdvancedSearch>();

    return (
        <>
            {savedSearches ? (
                <SavedSearchTools
                    entityName={entityName}
                    options={options}
                    savedSearches={savedSearches}
                    activeIds={savedSearchIds}
                    onChange={(ids) => onChange({ savedSearchIds: ids })}
                />
            ) : null}
            <NewSearchButton
                entityName={entityName}
                options={options}
                search={advancedSearch}
                onApply={(search) => onChange({ advancedSearch: search })}
                onSave={savedSearches && setUnnamedSearch}
            />
            {savedSearches && unnamedSearch ? (
                <SaveSearchDialog
                    type={unnamedSearch.type}
                    onClose={() => setUnnamedSearch(undefined)}
                    onSubmit={async (name) => {
                        const id = await savedSearches.onAdd({ ...unnamedSearch, name });

                        onChange({
                            advancedSearch: undefined,
                            savedSearchIds: [...savedSearchIds, id],
                        });
                    }}
                />
            ) : null}
        </>
    );
}
