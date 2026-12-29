import Box from "@mui/material/Box";
import { type Theme, createTheme, ThemeProvider } from "@mui/material/styles";
import { type DataGridPremiumProps, DataGridPremium } from "@mui/x-data-grid-premium";
import type {} from "@mui/x-data-grid-premium/themeAugmentation";
import pluralize from "pluralize";
import React, { type ReactNode, useMemo } from "react";

import { ROW_BUTTONS_CLASS } from "../rows/RowActions";

const FOOTER_HEIGHT = 53;
const HEADER_HEIGHT = 39;
const ROW_HEIGHT = 44;
const MIN_ROW_COUNT = 3;

const DRAFT_ROW_CLASS = "draft-row";

/// 16px side padding (X 7's is 24px), no border above the footer.
const COLUMNS_PANEL_PROPS = {
    id: "explorer-columns-panel",
    sx: {
        ".MuiDataGrid-columnsManagementHeader": { px: 2, pt: 1.5, pb: 1 },
        ".MuiDataGrid-columnsManagementSearchInput .MuiInputBase-root": { px: 0 },
        ".MuiDataGrid-columnsManagement": { px: 2, pt: 0.5, pb: 1.5 },
        ".MuiDataGrid-columnsManagementFooter": { borderTop: "none", px: 2, py: 1 },
        ".MuiDataGrid-columnsManagementFooter .MuiFormControlLabel-label": { fontSize: 14 },
        // MUI's -11px label margin puts the checkboxes left of the search field.
        ".MuiDataGrid-columnsManagement .MuiFormControlLabel-root, .MuiDataGrid-columnsManagementFooter .MuiFormControlLabel-root":
            { ml: -0.5 },
    },
};

/// X 6's search field: an underlined "Find column" input without the search and clear icons.
const COLUMNS_MANAGEMENT_PROPS = {
    searchInputProps: {
        variant: "standard" as const,
        size: "medium" as const,
        label: "Find column",
        placeholder: "Column title",
        // Replaces the grid's `slotProps.input`, which holds the icons.
        slotProps: { input: {} },
    },
};

interface ExplorerGridProps extends DataGridPremiumProps {
    entityName: string;
    /** The height of exactly this many rows. Default: all the height there is. */
    fixedRowCount?: number;
    /** What goes above the grid. */
    header?: ReactNode;
}

/**
 * The grid with the look of the explorers. It keeps no state of its own. Memoize what you pass: any
 * prop that changes renders all the cells.
 */
export function ExplorerGrid({
    entityName,
    fixedRowCount,
    header,
    density = "compact",
    slotProps,
    ...gridProps
}: ExplorerGridProps) {
    const localeText = useMemo(
        () => ({ noRowsLabel: `No ${pluralize(entityName)} Yet` }),
        [entityName],
    );
    const allSlotProps = useMemo(
        () => ({
            columnsPanel: COLUMNS_PANEL_PROPS,
            columnsManagement: COLUMNS_MANAGEMENT_PROPS,
            loadingOverlay: { className: "explorer-loader" },
            ...slotProps,
            row: { style: { cursor: "pointer" }, ...slotProps?.row },
        }),
        [slotProps],
    );

    return (
        <Box
            className={`explorer-${entityName.toLowerCase()}`}
            sx={{
                position: "relative",
                backgroundColor: "common.white",
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
                flexGrow: 1,
                minWidth: 0,
                height: "100%",
                minHeight: "100%",
            }}>
            {header}
            <Box
                className="explorer-height-controller"
                sx={getHeightSx(fixedRowCount, gridProps.hideFooter)}>
                <ThemeProvider theme={withWhiteGridBackgrounds}>
                    <DataGridPremium
                        {...gridProps}
                        sx={getGridSx}
                        density={density}
                        getRowHeight={getRowHeight}
                        getRowClassName={getRowClassName}
                        localeText={localeText}
                        slotProps={allSlotProps}
                        paginationMode="server"
                        sortingMode="server"
                        disableAggregation
                        disableColumnFilter
                        disableRowGrouping
                        disableRowSelectionExcludeModel
                        disableRowSelectionOnClick
                    />
                </ThemeProvider>
            </Box>
        </Box>
    );
}

/// The grid's header and pinned cells are white, not the theme's gray background.default. X 8 blends
/// the pinned cells' hover and selection colors from `palette.DataGrid`, not from its CSS variables.
function withWhiteGridBackgrounds(theme: Theme): Theme {
    const { white } = theme.palette.common;
    return createTheme(theme, { palette: { DataGrid: { headerBg: white, pinnedBg: white } } });
}

function getHeightSx(fixedRowCount?: number, isFooterHidden?: boolean) {
    const height = (rowCount: number) =>
        HEADER_HEIGHT + ROW_HEIGHT * rowCount + (isFooterHidden ? 0 : FOOTER_HEIGHT);

    return fixedRowCount
        ? {
              height: height(fixedRowCount),
              overflow: "hidden",
              ...(isFooterHidden ? {} : { minHeight: "100%" }),
          }
        : { flexGrow: 1, overflow: "hidden", minHeight: height(MIN_ROW_COUNT) };
}

function getRowHeight() {
    return ROW_HEIGHT;
}

function getRowClassName({ row }: { row: { isDraft?: boolean } }) {
    return row.isDraft ? DRAFT_ROW_CLASS : "";
}

function getGridSx(theme: Theme) {
    return {
        "&.MuiDataGrid-withBorderColor": { border: "none", borderRadius: 0 },
        "&.MuiDataGrid-root--densityCompact .MuiDataGrid-cell": { py: 0.5 },
        "&.MuiDataGrid-root--densityStandard .MuiDataGrid-cell": { py: 2 },
        "&.MuiDataGrid-root--densityComfortable .MuiDataGrid-cell": { py: 3 },
        ".MuiDataGrid-footerContainer .MuiTablePagination-selectLabel": { m: 0, pb: 0.4 },
        "--DataGrid-rowBorderColor": theme.palette.border.main,
        // X 7 cells are blocks that center one line of text only: chips and icons went to the top.
        ".MuiDataGrid-cell": { display: "flex", alignItems: "center", lineHeight: "inherit" },
        // As in X 6: column separators show only while the pointer is over the header row.
        "@media (hover: hover)": {
            ".MuiDataGrid-columnSeparator": { visibility: "hidden" },
            ".MuiDataGrid-columnHeaders:hover .MuiDataGrid-columnSeparator, .MuiDataGrid-columnSeparator--resizing":
                { visibility: "visible" },
        },
        [`.MuiDataGrid-row:hover .${ROW_BUTTONS_CLASS}`]: { visibility: "visible" },
        ".MuiDataGrid-toolbar": { minHeight: "auto", mx: 1.3, p: 0.5 },
        ".MuiDataGrid-withBorderColor": { borderColor: theme.palette.border.main },
        // TODO: remove styles below after removing bootstrap
        ".MuiTablePagination-displayedRows": { m: 0 },
        ".MuiSelect-select": { fontSize: 14, lineHeight: theme.spacing(2.5) },
        ".MuiDataGrid-toolbar .MuiButtonBase-root": {
            minWidth: "initial",
            padding: "6px 8px",
        },
        ".MuiDataGrid-toolbar .toolbarTools span": { margin: 0 },
        [`.MuiDataGrid-row.${DRAFT_ROW_CLASS}`]: {
            backgroundColor: theme.palette.grey[100],
            // Pinned cells have their own background since X 7.
            ".MuiDataGrid-cell--pinnedLeft, .MuiDataGrid-cell--pinnedRight": {
                backgroundColor: "inherit",
            },
        },
    };
}
