import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import React from "react";

import type { ExplorerFilter } from "../types";

interface FilterButtonsProps {
    filters: ExplorerFilter[];
    activeIds: string[];
    onChange: (activeIds: string[]) => void;
}

export function FilterButtons({ filters, activeIds, onChange }: FilterButtonsProps) {
    return filters.map(({ id, label, tooltip }) => {
        const isActive = activeIds.includes(id);

        return (
            <Tooltip key={id} placement="top" title={tooltip}>
                <Button
                    id={`toolname-${id}`}
                    className="SearchButton"
                    size="small"
                    aria-pressed={isActive}
                    variant={isActive ? "contained" : "outlined"}
                    color={isActive ? "primary" : "inherit"}
                    sx={{ textTransform: "uppercase" }}
                    onClick={() =>
                        onChange(
                            isActive
                                ? activeIds.filter((activeId) => activeId !== id)
                                : [...activeIds, id],
                        )
                    }>
                    {label}
                </Button>
            </Tooltip>
        );
    });
}
