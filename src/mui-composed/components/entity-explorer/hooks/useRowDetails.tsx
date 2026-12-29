import type { DataGridPremiumProps, GridRowParams } from "@mui/x-data-grid-premium";
import React, { useState } from "react";

import { type GridRow, isBackRow } from "../columns/gridColumns";
import { getRowDetailsHeight, RowDetails } from "../rows/RowDetails";
import type { ExplorerSet } from "../types";

/** The rows that are expanded, with their details below them. */
export function useRowDetails() {
    const [expandedIds, setExpandedIds] = useState<string[]>([]);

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

function getRowDetails({ row }: GridRowParams<GridRow<object, ExplorerSet>>) {
    return isBackRow(row) ? null : <RowDetails id={row.id} entity={row.entity} />;
}
