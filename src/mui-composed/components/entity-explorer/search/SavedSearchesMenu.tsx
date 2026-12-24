import DeleteIcon from "@mui/icons-material/Delete";
import ManageSearchIcon from "@mui/icons-material/ManageSearch";
import IconButton from "@mui/material/IconButton";
import React from "react";

import Dropdown from "../../../../mui/components/dropdown";
import type { SavedAdvancedSearch } from "../types";

interface SavedSearchesMenuProps {
    searches: SavedAdvancedSearch[];
    onSelect: (id: string) => void;
    onDelete: (id: string) => void;
}

export function SavedSearchesMenu({ searches, onSelect, onDelete }: SavedSearchesMenuProps) {
    return (
        <Dropdown
            id="saved-advanced-searches-tool"
            popperProps={{ id: "saved-advanced-searches-tool-popper" }}
            buttonContent="Saved searches"
            buttonProps={{ color: "inherit" }}
            actions={searches.map(({ id, name }) => ({
                id: `apply-${id}`,
                content: name,
                icon: <ManageSearchIcon />,
                // A click on the delete button is a click on the item too.
                onClick: (_action, event) => {
                    if (!event.isDefaultPrevented()) {
                        onSelect(id);
                    }
                },
                endIcon: (
                    <IconButton
                        id={`remove-${id}`}
                        className="remove-advanced-search"
                        size="small"
                        onClick={(event) => {
                            event.preventDefault();
                            onDelete(id);
                        }}>
                        <DeleteIcon />
                    </IconButton>
                ),
                menuItemProps: { "data-tid": name },
            }))}
        />
    );
}
