import Folder from "@mui/icons-material/Folder";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import React from "react";
import s from "underscore.string";

interface SetBreadcrumbProps {
    title: string;
    isOpen: boolean;
    onClick: () => void;
}

export function SetBreadcrumb({ title, isOpen, onClick }: SetBreadcrumbProps) {
    const color = isOpen ? "text.primary" : "text.secondary";

    return (
        <Box
            data-tid={s.slugify(title)}
            onClick={onClick}
            sx={{
                borderRadius: 1.5,
                px: 0.5,
                display: "flex",
                placeItems: "center",
                cursor: "pointer",
                "&:hover": { backgroundColor: "grey.300" },
            }}>
            <Folder fontSize="small" sx={{ color }} />
            <Typography variant="subtitle2" sx={{ pl: 1, color }}>
                {title}
            </Typography>
        </Box>
    );
}
