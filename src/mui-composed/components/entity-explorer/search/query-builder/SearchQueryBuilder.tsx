import "react-querybuilder/dist/query-builder.css";

import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import React from "react";
import {
    type Controls,
    type Field,
    type FullField,
    type RuleGroupType,
    QueryBuilder,
    RuleGroup,
} from "react-querybuilder";

import { AddButton } from "./AddButton";
import { CombinatorSelector } from "./CombinatorSelector";
import { RemoveButton } from "./RemoveButton";
import { Select } from "./Select";
import { ValueEditor } from "./ValueEditor";

const CONTROLS: Partial<Controls<FullField, string>> = {
    addGroupAction: (props) => <AddButton {...props} text="Group" />,
    addRuleAction: (props) => <AddButton {...props} text="Rule" />,
    removeGroupAction: RemoveButton,
    removeRuleAction: RemoveButton,
    fieldSelector: (props) => <Select {...props} testId="advanced-search-field" />,
    operatorSelector: (props) => <Select {...props} testId="advanced-search-operator" />,
    combinatorSelector: CombinatorSelector,
    valueEditor: ValueEditor,
    ruleGroup: (props) => (
        <Paper>
            <RuleGroup {...props} />
        </Paper>
    ),
};

interface SearchQueryBuilderProps {
    query: RuleGroupType;
    fields: Field[];
    onChange: (query: RuleGroupType) => void;
}

/** The query builder with MUI controls. */
export function SearchQueryBuilder({ query, fields, onChange }: SearchQueryBuilderProps) {
    return (
        <Box sx={{ ".ruleGroup": { background: "transparent" } }}>
            <QueryBuilder
                fields={fields}
                query={query}
                onQueryChange={onChange}
                controlElements={CONTROLS}
            />
        </Box>
    );
}
