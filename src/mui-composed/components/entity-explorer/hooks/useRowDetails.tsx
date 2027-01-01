import type { DataGridPremiumProps, GridApi, GridRowParams } from "@mui/x-data-grid-premium";
import React, { type RefObject, useCallback, useMemo } from "react";

import { type GridRow, isBackRow } from "../columns/gridColumns";
import { DocumentViewer } from "../rows/DocumentViewer";
import { LoadedDocument } from "../rows/LoadedDocument";
import { getRowDetailsHeight, RowDetails } from "../rows/RowDetails";
import type { ExplorerSet, SearchableListProps } from "../types";

type LoadDetails = NonNullable<SearchableListProps<object, ExplorerSet>["loadDetails"]>;

interface RowDetailsParams {
    gridApiRef: RefObject<GridApi | null>;
    /** The loaded documents are kept until these change. */
    rows: object[];
    loadDetails?: LoadDetails;
}

/**
 * The details below the expanded rows. The grid keeps which rows are expanded: as a prop of the grid,
 * each change would render all of its cells.
 */
export function useRowDetails({ gridApiRef, rows, loadDetails }: RowDetailsParams) {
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
    };

    const setExpanded = useCallback(
        (ids: string[], isExpanded: boolean) => {
            const expandedIds = new Set(gridApiRef.current?.getExpandedDetailPanels());
            ids.forEach((id) => (isExpanded ? expandedIds.add(id) : expandedIds.delete(id)));
            gridApiRef.current?.setExpandedDetailPanels(expandedIds);
        },
        [gridApiRef],
    );

    return {
        detailProps,
        expand: useCallback((ids: string[]) => setExpanded(ids, true), [setExpanded]),
        collapse: useCallback((ids: string[]) => setExpanded(ids, false), [setExpanded]),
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
