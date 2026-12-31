import type {
    ExplorerFilter,
    ExplorerSearch,
} from "../../../mui-composed/components/entity-explorer";

export const FILTERS: ExplorerFilter[] = [
    { id: "drafts", label: "Drafts", tooltip: "Show drafts only" },
    { id: "2d", label: "2D", tooltip: "Show 2D materials only" },
];

export const SEARCH: ExplorerSearch = {
    fields: [
        { id: "name" },
        { id: "formula" },
        { id: "tags", type: "tags" },
        { id: "createdAt", type: "date" },
        { id: "isPublic", type: "boolean" },
        { id: "draft", field: "isDraft", type: "boolean" },
        {
            id: "density",
            field: "properties",
            type: "number",
            element: { where: { name: "density" }, field: "value" },
        },
        {
            id: "symmetry",
            field: "properties",
            element: { where: { name: "symmetry" }, field: "symbol" },
        },
    ],
    jsonSchema: {
        type: "object",
        properties: {
            name: { type: "string", description: "The name of the material" },
            formula: { type: "string", description: "The chemical formula" },
            createdAt: { type: "string", description: "An ISO date" },
            isPublic: { type: "boolean" },
            // A property of a JSON schema may be a boolean: no suggestion for it.
            anything: true,
        },
    },
};
