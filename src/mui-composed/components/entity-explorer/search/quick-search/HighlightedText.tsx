import Typography from "@mui/material/Typography";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import React from "react";

export function HighlightedText({ text, query }: { text: string; query: string }) {
    return parse(text, match(text, query, { insideWords: true })).map((part, index) => (
        <Typography
            // eslint-disable-next-line react/no-array-index-key -- the parts have no id
            key={index}
            variant="caption"
            sx={{ color: "text.primary", fontWeight: part.highlight ? "bold" : "initial" }}>
            {part.text}
        </Typography>
    ));
}
