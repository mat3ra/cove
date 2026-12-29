import ChevronRight from "@mui/icons-material/ChevronRight";
import Box from "@mui/material/Box";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Divider from "@mui/material/Divider";
import React from "react";

import type { ExplorerSetNavigation } from "../types";
import { SetBreadcrumb } from "./SetBreadcrumb";

export function SetBreadcrumbs({ path, onOpen }: ExplorerSetNavigation) {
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
