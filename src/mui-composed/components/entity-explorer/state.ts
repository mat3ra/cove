import type { ExplorerState, SavedSearch } from "./types";

export const DEFAULT_STATE: ExplorerState = {
    page: 0,
    pageSize: 20,
    sort: [],
    searchText: "",
    filterIds: [],
    savedSearchIds: [],
};

/** The MongoDB selectors of the advanced searches that are on: a row has to match all of them. */
export function getSearchSelectors(
    { advancedSearch, savedSearchIds }: ExplorerState,
    savedSearches: SavedSearch[] = [],
): object[] {
    const searches = [
        ...(advancedSearch ? [advancedSearch] : []),
        ...savedSearches.filter(({ id }) => savedSearchIds.includes(id)),
    ];

    return searches.flatMap((search) => {
        switch (search.type) {
            case "advancedSearch":
                return [search.config.selector];
            case "proSearch":
                return [search.config];
            default:
                return [];
        }
    });
}
