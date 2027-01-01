import MoreVert from "@mui/icons-material/MoreVert";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import React, { type ReactNode, useEffect, useRef, useState } from "react";

interface ToolbarActionsProps {
    /** A new array is observed again, also with the same actions. */
    actions: { id: string; component: ReactNode }[];
}

/** Buttons in one line. The ones that do not fit are in a menu at its end. */
export function ToolbarActions({ actions }: ToolbarActionsProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [hiddenIds, setHiddenIds] = useState<string[]>([]);
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);

    // Only the current actions: the selection may have changed since one of them was hidden.
    const menuItems = actions.filter(({ id }) => hiddenIds.includes(id));
    const closeMenu = () => setAnchor(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(({ isIntersecting, target }) => {
                    if (target instanceof HTMLElement) {
                        target.style.visibility = isIntersecting ? "visible" : "hidden";
                    }
                });
                setHiddenIds((ids) => [
                    ...ids.filter((id) => !entries.some(({ target }) => target.id === id)),
                    ...entries
                        .filter(({ isIntersecting }) => !isIntersecting)
                        .map(({ target }) => target.id),
                ]);
            },
            { root: containerRef.current, threshold: 1 },
        );

        [...(containerRef.current?.children ?? [])].forEach((child) => observer.observe(child));

        return () => observer.disconnect();
    }, [actions]);

    return (
        <>
            <Box
                ref={containerRef}
                sx={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    overflow: "hidden",
                    textWrap: "nowrap",
                }}>
                {actions.map(({ id, component }) => (
                    <Box id={id} key={id} sx={{ display: "inline-flex", mr: 1.5 }}>
                        {component}
                    </Box>
                ))}
            </Box>
            <IconButton
                data-tid="tools-expander"
                onClick={(event) => setAnchor(event.currentTarget)}
                sx={{ visibility: menuItems.length ? "visible" : "hidden" }}>
                <MoreVert />
            </IconButton>
            <Menu
                anchorEl={anchor}
                open={Boolean(anchor)}
                onClose={closeMenu}
                data-tid="tools-expander-list">
                {menuItems.map(({ id, component }) => (
                    <MenuItem key={id} onClick={closeMenu}>
                        {component}
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
}
