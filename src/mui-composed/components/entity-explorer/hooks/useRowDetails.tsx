import type { DataGridPremiumProps, GridRowParams } from "@mui/x-data-grid-premium";
import React, { useCallback, useMemo, useState } from "react";

import { type GridRow, isBackRow } from "../columns/gridColumns";
import { DocumentViewer } from "../rows/DocumentViewer";
import { LoadedDocument } from "../rows/LoadedDocument";
import { getRowDetailsHeight, RowDetails } from "../rows/RowDetails";
import type { ExplorerSet, SearchableListProps } from "../types";

type LoadDetails = NonNullable<SearchableListProps<object, ExplorerSet>["loadDetails"]>;

interface RowDetailsParams {
    /** The loaded documents are kept until these change. */
    rows: object[];
    loadDetails?: LoadDetails;
}

/** The rows that are expanded, with their details below them. */
export function useRowDetails({ rows, loadDetails }: RowDetailsParams) {
    const [expandedIds, setExpandedIds] = useState<string[]>([]);

    const load = useMemo(
        () => (rows && loadDetails ? keepDocuments(loadDetails) : undefined),
        [rows, loadDetails],
    );

    /// The grid calls it for every row, expanded or not: the loading starts when the panel is shown.
    const getRowDetails = useCallback(
        ({ row }: GridRowParams<GridRow<object, ExplorerSet>>) =>
            isBackRow(row) ? null : (
                <RowDetails id={row.id}>
                    {load ? (
                        <LoadedDocument id={row.id} load={load} />
                    ) : (
                        <DocumentViewer document={row.entity} />
                    )}
                </RowDetails>
            ),
        [load],
    );

    const detailProps: Partial<DataGridPremiumProps> = {
        getDetailPanelContent: getRowDetails,
        getDetailPanelHeight: getRowDetailsHeight,
        detailPanelExpandedRowIds: new Set(expandedIds),
        onDetailPanelExpandedRowIdsChange: (ids) => setExpandedIds([...ids].map(String)),
    };

    return {
        detailProps,
        expand: (ids: string[]) =>
            setExpandedIds((previous) => [...new Set([...previous, ...ids])]),
        collapse: (ids: string[]) =>
            setExpandedIds((previous) => previous.filter((id) => !ids.includes(id))),
    };
}

/** The grid removes a panel that is scrolled away: a document is loaded once, unless it has failed. */
function keepDocuments(loadDetails: LoadDetails): LoadDetails {
    const requests = new Map<string, Promise<object>>();

    return (id) => {
        const request = requests.get(id) ?? loadDetails(id);
        requests.set(id, request);
        request.catch(() => requests.delete(id));

        return request;
    };
}
