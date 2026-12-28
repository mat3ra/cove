import Button, { type ButtonProps } from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import React, { type ReactNode, type SubmitEvent, useState } from "react";

import { useGridActions } from "../hooks/useGridActions";

interface FormDialogProps {
    /** Also the prefix of the buttons' ids. */
    id: string;
    title: string;
    submitLabel?: string;
    submitColor?: ButtonProps["color"];
    canSubmit?: boolean;
    /** The dialog closes when it ends, and stays open if it fails. */
    onSubmit: () => Promise<void>;
    onClose: () => void;
    children: ReactNode;
}

/** A question to the user: fields or a text, "Cancel" and the button (or Enter) that submits. */
export function FormDialog({
    id,
    title,
    submitLabel = "Submit",
    submitColor,
    canSubmit = true,
    onSubmit,
    onClose,
    children,
}: FormDialogProps) {
    const { onError } = useGridActions();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const submit = async (event: SubmitEvent) => {
        event.preventDefault();
        // React events also go to the parents of the dialog, which can be in another form.
        event.stopPropagation();
        setIsSubmitting(true);

        try {
            await onSubmit();
            onClose();
        } catch (error) {
            onError(error, `Failed: ${title}`);
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open id={id} fullWidth onClose={isSubmitting ? undefined : onClose}>
            <form onSubmit={submit}>
                <DialogTitle>{title}</DialogTitle>
                <DialogContent dividers>{children}</DialogContent>
                <DialogActions>
                    <Button id={`${id}-cancel-button`} disabled={isSubmitting} onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        id={`${id}-submit-button`}
                        type="submit"
                        color={submitColor}
                        disabled={!canSubmit}
                        loading={isSubmitting}>
                        {submitLabel}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}
