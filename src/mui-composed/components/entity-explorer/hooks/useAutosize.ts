import type { GridApi } from "@mui/x-data-grid-premium";
import { type RefObject, useCallback, useEffect, useRef } from "react";

import type { GridSettings } from "./useColumnSettings";

const NO_SETTINGS: GridSettings = { visible: {}, pinned: {}, widths: {} };

interface AutosizeParams {
    gridApiRef: RefObject<GridApi | null>;
    isLoading: boolean;
    hasRows: boolean;
    /** Of the columns the user can set up. */
    settings?: GridSettings;
}

/**
 * Fits the columns to their content when the first rows arrive and when other columns are shown or
 * pinned. The widths the user has chosen stay.
 */
export function useAutosize({
    gridApiRef,
    isLoading,
    hasRows,
    settings = NO_SETTINGS,
}: AutosizeParams) {
    const { visible, pinned, widths } = settings;
    const isFittedRef = useRef(false);
    const isFittingRef = useRef(false);

    useEffect(() => {
        isFittedRef.current = false;
    }, [visible, pinned, hasRows]);

    useEffect(() => {
        if (isLoading || !hasRows || isFittedRef.current) {
            return undefined;
        }

        const fit = async () => {
            const columns = gridApiRef.current?.getAllColumns() ?? [];
            isFittedRef.current = true;
            isFittingRef.current = true;

            try {
                await gridApiRef.current?.autosizeColumns({
                    columns: columns.map(({ field }) => field).filter((field) => !widths[field]),
                    includeHeaders: true,
                    includeOutliers: true,
                    expand: true,
                });
            } finally {
                isFittingRef.current = false;
            }
        };

        // Once the grid has drawn the rows.
        const timer = setTimeout(() => fit().catch(console.error), 100);
        return () => clearTimeout(timer);
    }, [gridApiRef, isLoading, hasRows, visible, pinned, widths]);

    /** The grid reports the fitted widths as if the user had set them. */
    const getIsFitting = useCallback(() => isFittingRef.current, []);

    return { getIsFitting };
}
