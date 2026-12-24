import Tune from "@mui/icons-material/Tune";
import Button from "@mui/material/Button";
import React, { useState } from "react";

import { AppliedMark } from "./AppliedMark";
import { type NewSearchEditorProps, NewSearchEditor } from "./NewSearchEditor";
import { SearchPopover } from "./SearchPopover";

type NewSearchButtonProps = Omit<NewSearchEditorProps, "onClose">;

export function NewSearchButton({ search, ...props }: NewSearchButtonProps) {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const close = () => setAnchor(null);

    return (
        <>
            <Button
                id="advanced-search-tool"
                size="small"
                variant="text"
                color="inherit"
                sx={{ textTransform: "none" }}
                startIcon={<Tune />}
                endIcon={search ? <AppliedMark /> : null}
                onClick={(event) => setAnchor(event.currentTarget)}>
                Advanced
            </Button>
            <SearchPopover anchorEl={anchor} onClose={close}>
                <NewSearchEditor onClose={close} search={search} {...props} />
            </SearchPopover>
        </>
    );
}
