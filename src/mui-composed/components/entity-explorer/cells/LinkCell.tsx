import Link from "@mui/material/Link";
import React from "react";

export function LinkCell({ text, url }: { text: string; url: string }) {
    return (
        <Link
            href={url}
            target="_blank"
            underline="none"
            variant="caption"
            onClick={(event) => event.stopPropagation()}>
            {text}
        </Link>
    );
}
