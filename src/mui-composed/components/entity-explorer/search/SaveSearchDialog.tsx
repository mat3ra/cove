import TextField from "@mui/material/TextField";
import React, { useState } from "react";

import { FormDialog } from "../common/FormDialog";
import type { AdvancedSearch } from "../types";

const SAVE_DIALOG_IDS: Record<AdvancedSearch["type"], string> = {
    advancedSearch: "save-advanced-search-modal",
    proSearch: "save-pro-search-modal",
};

interface SaveSearchDialogProps {
    type: AdvancedSearch["type"];
    onClose: () => void;
    onSubmit: (name: string) => Promise<void>;
}

/** Asks for the name of the new search. */
export function SaveSearchDialog({ type, onClose, onSubmit }: SaveSearchDialogProps) {
    const id = SAVE_DIALOG_IDS[type];
    const [text, setText] = useState("");
    const name = text.trim();

    return (
        <FormDialog
            id={id}
            title="Save search"
            submitLabel="Save"
            canSubmit={Boolean(name)}
            onClose={onClose}
            onSubmit={() => onSubmit(name)}>
            <TextField
                id={`${id}-input`}
                autoFocus
                fullWidth
                placeholder="Search name"
                value={text}
                onChange={(event) => setText(event.target.value)}
            />
        </FormDialog>
    );
}
