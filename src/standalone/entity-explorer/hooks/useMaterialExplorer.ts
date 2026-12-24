import { useCallback, useEffect, useState } from "react";

import {
    type ExplorerSavedSearches,
    type ExplorerState,
    type SavedSearch,
    DEFAULT_STATE,
    getSearchSelectors,
} from "../../../mui-composed/components/entity-explorer";
import type { MaterialRow, MaterialServer } from "../server/MaterialServer";

const STATE_KEY = "material-explorer";

/** What an app does for its explorer: keeps the state, loads the rows, saves the searches. */
export function useMaterialExplorer(server: MaterialServer) {
    const [state, setState] = useState<ExplorerState>(loadState);
    const [setId, setSetId] = useState<string>();
    const [searches, setSearches] = useState<SavedSearch[]>([]);
    const [{ rows, count }, setList] = useState<{ rows: MaterialRow[]; count: number }>({
        rows: [],
        count: 0,
    });
    const [isLoading, setIsLoading] = useState(true);
    const [reloadCount, setReloadCount] = useState(0);
    const [lastRequest, setLastRequest] = useState("");

    useEffect(() => saveState(state), [state]);

    useEffect(() => {
        let isLatest = true;
        const query = { ...state, setId, selectors: getSearchSelectors(state, searches) };
        setIsLoading(true);

        server
            .list(query)
            .then((list) => {
                if (isLatest) {
                    setList(list);
                    setLastRequest(`Request ${server.listCount}: ${JSON.stringify(query)}`);
                    setIsLoading(false);
                }
            })
            .catch(console.error);

        return () => {
            isLatest = false;
        };
    }, [server, state, setId, searches, reloadCount]);

    const savedSearches: ExplorerSavedSearches = {
        items: searches,
        onAdd: async (search) => {
            const id = server.createId();
            await server.change();
            setSearches((items) => [...items, { ...search, id }]);
            return id;
        },
        onUpdate: async (search) => {
            await server.change();
            setSearches((items) => items.map((item) => (item.id === search.id ? search : item)));
        },
        onRemove: async (id) => {
            await server.change();
            setSearches((items) => items.filter((item) => item.id !== id));
        },
        onRemoveAll: async (type) => {
            await server.change();
            setSearches((items) => items.filter((item) => item.type !== type));
        },
    };

    return {
        lastRequest,
        rows,
        count,
        isLoading,
        onReload: useCallback(() => setReloadCount((current) => current + 1), []),
        state,
        onStateChange: (changes: Partial<ExplorerState>) =>
            setState((current) => ({ ...current, ...changes })),
        savedSearches,
        setId,
        openSet: (id?: string) => {
            setSetId(id);
            setState((current) => ({ ...current, page: 0 }));
        },
    };
}

/** The page and the sorting survive a reload of the browser tab. The searches are gone with the server. */
function loadState(): ExplorerState {
    const defaults = { ...DEFAULT_STATE, pageSize: 10 };
    const saved = sessionStorage.getItem(STATE_KEY);
    return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
}

function saveState({ page, pageSize, sort }: ExplorerState) {
    sessionStorage.setItem(STATE_KEY, JSON.stringify({ page, pageSize, sort }));
}
