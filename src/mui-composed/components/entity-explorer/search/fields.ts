import moment from "moment";
import type { Field, RuleGroupType } from "react-querybuilder";

import type { ExplorerSearchField } from "../types";
import { type SelectorField, buildMongoSelector } from "./mongoSelector";

const DATE_FORMAT = "MM-DD-YYYY HH:mm:ss";

const DATE_OPERATORS: Record<string, string> = {
    less: "$lt",
    less_or_equal: "$lte",
    greater: "$gt",
    greater_or_equal: "$gte",
};

/** The operator names are in the users' saved searches. */
const TAG_OPERATORS = ["contains", "not_contains", "equal", "not_equal"];

interface FieldType {
    /** Default: all the operators of the query builder. */
    operators?: string[];
    placeholder?: string;
    defaultValue?: string;
    inputType?: "number";
    /** Default: a text match. */
    transform?: SelectorField["transform"];
}

const NUMBER_OPERATORS: Record<string, string> = {
    "=": "$eq",
    "!=": "$ne",
    "<": "$lt",
    "<=": "$lte",
    ">": "$gt",
    ">=": "$gte",
};

const FIELD_TYPES: Record<NonNullable<ExplorerSearchField["type"]>, FieldType> = {
    text: {},
    number: {
        operators: Object.keys(NUMBER_OPERATORS),
        inputType: "number",
        transform: ({ operator, value }) => ({ [NUMBER_OPERATORS[operator]]: Number(value) }),
    },
    date: {
        operators: Object.keys(DATE_OPERATORS),
        placeholder: DATE_FORMAT.toUpperCase(),
        transform: ({ operator, value }) => {
            const date = moment(String(value), DATE_FORMAT);
            // Dates are stored as ISO strings, which sort as the dates do.
            return { [DATE_OPERATORS[operator]]: date.isValid() ? date.toISOString() : value };
        },
    },
    tags: {
        operators: TAG_OPERATORS,
        transform: ({ operator, value }) => {
            const isPart = operator.endsWith("contains");
            const selector = {
                $elemMatch: { $options: "i", $regex: isPart ? value : `^${value}$` },
            };
            return operator.startsWith("not_") ? { $not: selector } : selector;
        },
    },
    boolean: {
        operators: ["=", "!="],
        defaultValue: "true",
        transform: ({ operator, value }) =>
            (value === "true") === (operator === "=") ? true : { $ne: true },
    },
};

const DEFAULT_TYPE = "text";

/** A new search: one rule, on the first field. */
export function getEmptyQuery([{ id }]: ExplorerSearchField[]): RuleGroupType {
    return {
        combinator: "and",
        not: false,
        rules: [
            {
                combinator: "and",
                not: false,
                rules: [{ field: id, operator: "contains", value: "" }],
            },
        ],
    };
}

export function toBuilderField({ id, type = DEFAULT_TYPE }: ExplorerSearchField): Field {
    const { operators, placeholder, defaultValue, inputType } = FIELD_TYPES[type];

    return {
        name: id,
        label: id,
        placeholder,
        defaultValue,
        inputType,
        operators: operators?.map((name) => ({ name, label: name })),
    };
}

export function buildSelector(query: RuleGroupType, fields: ExplorerSearchField[]): object {
    return buildMongoSelector(query, fields.map(toSelectorField));
}

function toSelectorField({
    id,
    field = id,
    type = DEFAULT_TYPE,
    element,
}: ExplorerSearchField): SelectorField {
    return { id, field, element, transform: FIELD_TYPES[type].transform };
}
