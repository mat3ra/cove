import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import pluralize from "pluralize";
import React, { useMemo } from "react";

import CodeMirror, {
    combineByLabel,
    getFieldsSuggestions,
    jsonCompletions,
} from "../../../../other/codemirror";
import type { ExplorerSearch } from "../types";
import { CodeLine } from "./CodeLine";
import { MONGO_OPERATORS } from "./mongoOperators";

interface ProSearchEditorProps extends Pick<ExplorerSearch, "jsonSchema"> {
    entityName: string;
    text: string;
    onChange: (text: string) => void;
}

/** A MongoDB selector as text, with suggestions of the operators and the fields. */
export function ProSearchEditor({ entityName, jsonSchema, text, onChange }: ProSearchEditorProps) {
    const suggestions = useMemo(
        () => [...MONGO_OPERATORS, ...combineByLabel(getFieldsSuggestions(jsonSchema, "", []))],
        [jsonSchema],
    );

    return (
        <Box
            id="pro-search-wrapper"
            sx={{
                my: 2,
                backgroundColor: "rgba(0, 0, 0, 0.02)",
                border: 1,
                borderColor: "divider",
            }}>
            <CodeLine>const queryObject = </CodeLine>
            <Divider />
            <CodeMirror
                content={text}
                updateContent={onChange}
                options={{ tabSize: 4 }}
                language="json"
                completions={(context) =>
                    jsonCompletions(context, suggestions) ?? { from: context.pos, options: [] }
                }
            />
            <Divider />
            <CodeLine>
                {`db.collection(${pluralize(entityName).toLowerCase()}).find(queryObject)`}
            </CodeLine>
        </Box>
    );
}
