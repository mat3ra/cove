import TextField from "@mui/material/TextField";
import React, { useState } from "react";

import { FormDialog } from "../common/FormDialog";

interface CreateSetDialogProps {
    onClose: () => void;
    onSubmit: (name: string) => Promise<void>;
}

export function CreateSetDialog({ onClose, onSubmit }: CreateSetDialogProps) {
    const [text, setText] = useState("");
    const name = text.trim();

    return (
        <FormDialog
            id="create-set"
            title="Create set"
            canSubmit={Boolean(name)}
            onClose={onClose}
            onSubmit={() => onSubmit(name)}>
            <TextField
                id="create-set-text-input"
                autoFocus
                fullWidth
                margin="normal"
                size="small"
                placeholder="Enter a unique name for the new set"
                value={text}
                onChange={(event) => setText(event.target.value)}
            />
        </FormDialog>
    );
}
