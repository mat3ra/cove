import ChevronRight from "@mui/icons-material/ChevronRight";
import Box from "@mui/material/Box";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Divider from "@mui/material/Divider";
import React from "react";

import type { ExplorerSets } from "../types";
import { SetBreadcrumb } from "./SetBreadcrumb";

type SetBreadcrumbsProps = Pick<ExplorerSets, "path" | "onOpen">;

export function SetBreadcrumbs({ path, onOpen }: SetBreadcrumbsProps) {
    const items = [...path, { id: undefined, name: "Root" }].reverse();

    return (
        <>
            <Divider />
            <Box sx={{ padding: 1 }} data-tid="entity-set-breadcrumbs">
                <Breadcrumbs aria-label="breadcrumb" separator={<ChevronRight />}>
                    {items.map(({ id, name }, index) => (
                        <SetBreadcrumb
                            key={id ?? "root"}
                            title={name || "Unnamed Set"}
                            isOpen={index === items.length - 1}
                            onClick={() => onOpen(id)}
                        />
                    ))}
                </Breadcrumbs>
            </Box>
            <Divider />
        </>
    );
}
