import { useState } from "react";
import type { RuleGroupType } from "react-querybuilder";

import { showErrorAlert } from "../../../../other/alerts";
import { buildSelector, getEmptyQuery } from "../search/fields";
import type { AdvancedSearch, ExplorerSearch } from "../types";

export type SearchType = AdvancedSearch["type"];

/** Both editors keep what was typed while the user switches between them. */
export function useSearchDraft({ fields }: ExplorerSearch, initial?: AdvancedSearch) {
    const [type, setType] = useState<SearchType>(initial?.type ?? "advancedSearch");
    const [query, setQuery] = useState(() => getInitialQuery(fields, initial));
    const [proQuery, setProQuery] = useState(() => getInitialProQuery(initial));

    return {
        type,
        setType,
        query,
        setQuery,
        proQuery,
        setProQuery,
        /** Undefined, with an alert, if the text is not valid. */
        read: (): AdvancedSearch | undefined =>
            type === "advancedSearch"
                ? { type, config: { selector: buildSelector(query, fields), query } }
                : readProSearch(proQuery),
        reset: (search?: AdvancedSearch) => {
            setQuery(getInitialQuery(fields, search));
            setProQuery(getInitialProQuery(search));
        },
    };
}

export type SearchDraft = ReturnType<typeof useSearchDraft>;

function getInitialQuery(fields: ExplorerSearch["fields"], search?: AdvancedSearch): RuleGroupType {
    return search?.type === "advancedSearch" ? search.config.query : getEmptyQuery(fields);
}

function getInitialProQuery(search?: AdvancedSearch): string {
    return JSON.stringify(search?.type === "proSearch" ? search.config : {}, null, 4);
}

function readProSearch(text: string): AdvancedSearch | undefined {
    try {
        return { type: "proSearch", config: JSON.parse(text) };
    } catch {
        showErrorAlert("Can't search: provide query as valid JSON");
        return undefined;
    }
}
