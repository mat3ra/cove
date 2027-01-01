import DialogContentText from "@mui/material/DialogContentText";
import React from "react";

import { FormDialog } from "../common/FormDialog";

interface DeleteSearchDialogProps {
    name: string;
    onClose: () => void;
    onSubmit: () => Promise<void>;
}

export function DeleteSearchDialog({ name, onClose, onSubmit }: DeleteSearchDialogProps) {
    return (
        <FormDialog
            id="search-delete-confirm"
            title="Delete saved search?"
            submitLabel="Delete"
            submitColor="error"
            onClose={onClose}
            onSubmit={onSubmit}>
            <DialogContentText>{name}</DialogContentText>
        </FormDialog>
    );
}
