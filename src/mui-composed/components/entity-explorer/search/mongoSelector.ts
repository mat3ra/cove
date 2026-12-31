import type { RuleGroupType, RuleType } from "react-querybuilder";

import type { ExplorerSearchField } from "../types";

export interface SelectorField extends Pick<ExplorerSearchField, "element"> {
    /** The field's name in the query. */
    id: string;
    /** The field in the database. */
    field: string;
    /** Default: a text match. */
    transform?: (rule: RuleType) => unknown;
}

type Selector = Record<string, unknown>;

/** Builds a MongoDB selector from a query of the query builder. */
export function buildMongoSelector(query: RuleGroupType, fields: SelectorField[]): Selector {
    const selector = toGroupSelector(query, fields) ?? {};

    return Object.keys(selector).length && !("$and" in selector) && !("$or" in selector)
        ? { $and: [selector] }
        : selector;
}

/** Undefined for a group without rules, one level less for a group with one rule. */
function toGroupSelector(
    { combinator, rules }: RuleGroupType,
    fields: SelectorField[],
): Selector | undefined {
    const selectors = rules.flatMap((rule) => {
        const selector =
            "rules" in rule ? toGroupSelector(rule, fields) : toRuleSelector(rule, fields);
        return selector ? [selector] : [];
    });

    if (selectors.length < 2) {
        return selectors[0];
    }

    return { [combinator.toLowerCase() === "or" ? "$or" : "$and"]: selectors };
}

function toRuleSelector(rule: RuleType, fields: SelectorField[]): Selector {
    const searchField = fields.find(({ id }) => id === rule.field);
    const match = (searchField?.transform ?? matchText)(rule);
    const element = searchField?.element;

    return {
        [searchField?.field ?? rule.field]: element
            ? { $elemMatch: { ...element.where, [element.field]: match } }
            : match,
    };
}

/** By the operator names of the query builder. */
const TEXT_OPERATORS: Record<string, (text: string, values: unknown[]) => unknown> = {
    "=": (text) => matchPattern(`^${text}$`),
    "!=": (text) => matchPattern(`^(?!${text}$).*$`),
    "<": (_text, [value]) => ({ $lt: value }),
    "<=": (_text, [value]) => ({ $lte: value }),
    ">": (_text, [value]) => ({ $gt: value }),
    ">=": (_text, [value]) => ({ $gte: value }),
    contains: (text) => matchPattern(text),
    beginsWith: (text) => matchPattern(`^${text}`),
    endsWith: (text) => matchPattern(`${text}$`),
    doesNotContain: (text) => matchPattern(`^((?!${text}).)*$`),
    doesNotBeginWith: (text) => matchPattern(`^(?!${text})`),
    doesNotEndWith: (text) => matchPattern(`(?<!${text})$`),
    null: () => null,
    notNull: () => ({ $ne: null }),
    in: (_text, values) => ({ $in: values }),
    notIn: (_text, values) => ({ $nin: values }),
    between: (_text, [from, to]) => ({ $gte: from, $lte: to }),
    notBetween: (_text, [from, to]) => ({ $lt: from, $gt: to }),
};

function matchText({ operator, value }: RuleType): unknown {
    const values: unknown[] = Array.isArray(value) ? value : [value];
    const match = TEXT_OPERATORS[operator];

    return match ? match(escapeRegExp(String(values[0] ?? "")), values) : values[0];
}

function matchPattern(pattern: string) {
    return { $options: "i", $regex: pattern };
}

function escapeRegExp(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
