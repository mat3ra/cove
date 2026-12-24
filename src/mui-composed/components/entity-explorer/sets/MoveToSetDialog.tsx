import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import React, { useState } from "react";

import { FormDialog } from "../common/FormDialog";

/** Without an id it is the top level. */
export interface TargetSet {
    id?: string;
    name: string;
}

interface MoveToSetDialogProps {
    targets: TargetSet[];
    onClose: () => void;
    onSubmit: (setId?: string) => Promise<void>;
}

export function MoveToSetDialog({ targets, onClose, onSubmit }: MoveToSetDialogProps) {
    const [target, setTarget] = useState<TargetSet | null>(null);

    return (
        <FormDialog
            id="set-select"
            title="Move to set"
            canSubmit={Boolean(target)}
            onClose={onClose}
            onSubmit={() => onSubmit(target?.id)}>
            <Autocomplete
                id="set-select-auto-complete"
                fullWidth
                openOnFocus
                options={targets}
                getOptionLabel={({ name }) => name}
                getOptionKey={({ id = "" }) => id}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                value={target}
                onChange={(_event, value) => setTarget(value)}
                renderInput={(params) => (
                    <TextField {...params} placeholder="Search sets by name..." margin="normal" />
                )}
            />
        </FormDialog>
    );
}
