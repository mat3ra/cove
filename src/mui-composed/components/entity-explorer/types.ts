import type { ButtonProps } from "@mui/material/Button";
import type { SvgIconProps } from "@mui/material/SvgIcon";
import type { GridColDef } from "@mui/x-data-grid-premium";
import type { JSONSchema7 } from "json-schema";
import type { ComponentType, MouseEvent, ReactNode } from "react";
import type { RuleGroupType } from "react-querybuilder";

/** An icon of `@mui/icons-material`, or a component with the same props. */
export type ExplorerIcon = ComponentType<SvgIconProps>;

/** A set (folder) of entities. */
export interface ExplorerSet {
    name: string;
}

interface RowBase {
    id: string;
    /** What the user may do with the row, by the id of the action. */
    permissions: Record<string, boolean>;
}

export interface ExplorerEntityRow<Entity extends object> extends RowBase {
    isSet: false;
    entity: Entity;
    /** Shown on a gray background. */
    isDraft?: boolean;
}

export interface ExplorerSetRow<EntitySet extends ExplorerSet> extends RowBase {
    isSet: true;
    entity: EntitySet;
}

export type ExplorerRow<Entity extends object, EntitySet extends ExplorerSet> =
    | ExplorerEntityRow<Entity>
    | ExplorerSetRow<EntitySet>;

/**
 * What a cell holds (`value`) and how it looks (`render`).
 * @example
 * value: ({ tags }) => tags.join(", "),
 * render: ({ tags }) => <ChipsCell items={tags} />,
 */
export interface ExplorerCell<Item> {
    /** The text of the cell: shown when there is no `render`, and what the exports contain. */
    value?: (item: Item) => string | undefined;
    /**
     * What the cell shows in place of the text: chips, a label, an icon. Define `value` too if the
     * cell has a text, or it is empty in the exports.
     */
    render?: (item: Item) => ReactNode;
}

export interface ExplorerColumn<Entity, EntitySet = ExplorerSet>
    extends ExplorerCell<Entity>,
        Pick<
            GridColDef,
            | "align"
            | "cellClassName"
            | "disableColumnMenu"
            | "flex"
            | "headerClassName"
            | "hideable"
            | "maxWidth"
            | "minWidth"
            | "renderHeader"
            | "width"
        > {
    /** Also the key in the saved columns: renaming it drops the column from them. */
    id: string;
    title: string;
    /**
     * The field the app sorts the list by, whatever `value` returns: the grid has only the loaded
     * page. Without it the column is not sortable.
     */
    sortBy?: string;
    /**
     * The stored fields the cells read, those of a set too, as dotted paths: for an app that loads
     * only the fields of its columns. The explorer itself does not use them.
     */
    fields?: string[];
    /** Off until the user turns it on. */
    isHidden?: boolean;
    /** The side it is pinned to until the user unpins it. */
    pinned?: "left" | "right";
    /** The cell of a set. Default: "-". */
    set?: ExplorerCell<EntitySet>;
    /** The cell of the ".." row, which leads out of the open set. Default: empty. */
    back?: ExplorerCell<undefined>;
}

/** What an action or a tool can use. */
export interface ExplorerActionContext<Entity extends object, EntitySet extends ExplorerSet> {
    /** The loaded page. */
    rows: ExplorerRow<Entity, EntitySet>[];
    reload: () => void;
    open: (rowId: string) => void;
    expand: (rowIds: string[]) => void;
    collapse: (rowIds: string[]) => void;
}

/**
 * What a button does: `run` changes something right away, `dialog` gives the dialog it opens. The
 * explorer renders the dialog until `onClose`, each time with the current rows and context; it may
 * be a `lazy` component.
 */
export type RunOrDialog<Context, Rows extends unknown[] = []> =
    | { run: (...args: [...Rows, Context]) => void | Promise<void>; dialog?: never }
    | {
          dialog: (...args: [...Rows, Context & { onClose: () => void }]) => ReactNode;
          run?: never;
      };

/** `menu`: the row's menu, `row`: a button in the row, `selection`: above the grid. */
export type ExplorerActionPlace = "menu" | "row" | "selection";

export interface ExplorerActionOptions<Entity extends object, EntitySet extends ExplorerSet> {
    /** Also the name of the permission that allows it. */
    id: string;
    label: string;
    icon: ExplorerIcon;
    /** Default: the row's menu only. */
    places?: ExplorerActionPlace[];
    /** Default: both. */
    appliesTo?: "entities" | "sets";
    /** Default: the row's own permission with the action's id. */
    isAvailable?: (row: ExplorerRow<Entity, EntitySet>) => boolean;
}

/** A button about rows. After a `run` they are no longer selected. */
export type ExplorerAction<
    Entity extends object = object,
    EntitySet extends ExplorerSet = ExplorerSet,
> = ExplorerActionOptions<Entity, EntitySet> &
    RunOrDialog<ExplorerActionContext<Entity, EntitySet>, [rows: ExplorerRow<Entity, EntitySet>[]]>;

export interface ExplorerToolOptions extends Pick<ExplorerAction, "id" | "label" | "icon"> {
    /** The tools with the same menu are items of one dropdown. */
    menu?: { id: string; label: string };
    variant?: ButtonProps["variant"];
}

/** A button above the grid that is not about the rows: create, import. */
export type ExplorerTool<
    Entity extends object = object,
    EntitySet extends ExplorerSet = ExplorerSet,
> = ExplorerToolOptions & RunOrDialog<ExplorerActionContext<Entity, EntitySet>>;

/** A switch above the grid. The explorer only keeps its id in `state.filterIds`. */
export interface ExplorerFilter {
    id: string;
    label: string;
    tooltip?: string;
}

export interface ExplorerSearchField {
    /** Also the key in the saved searches. */
    id: string;
    /** The field in the MongoDB selector. Default: the id. */
    field?: string;
    /** Default: "text". */
    type?: "text" | "number" | "date" | "tags" | "boolean";
    /**
     * For an array of objects in `field`: the field to match in its elements that have `where`.
     * @example
     * { id: "volume", field: "properties", type: "number", element: { where: { name: "volume" }, field: "value" } }
     */
    element?: { where: Record<string, unknown>; field: string };
}

export interface ExplorerSearch {
    fields: ExplorerSearchField[];
    /** The fields the "Pro" editor suggests. */
    jsonSchema: JSONSchema7;
}

/** Built from the fields, or written as a MongoDB selector. */
export type AdvancedSearch =
    | { type: "advancedSearch"; config: { selector: object; query: RuleGroupType } }
    | { type: "proSearch"; config: object };

export type SavedAdvancedSearch = AdvancedSearch & { id: string; name: string };

/** An item of the quick search history. */
export interface SavedQuickSearch {
    type: "quickSearch";
    id: string;
    name: string;
    text: string;
}

export type SavedSearch = SavedAdvancedSearch | SavedQuickSearch;

/** `Omit` of a union, kept a union. */
type WithoutId<T> = T extends unknown ? Omit<T, "id"> : never;

export type NewSavedSearch = WithoutId<SavedSearch>;

export interface ExplorerSavedSearches {
    /** Memoized. */
    items: SavedSearch[];
    /** Gives the id of the new search. */
    onAdd: (search: NewSavedSearch) => Promise<string>;
    onUpdate: (search: SavedAdvancedSearch) => Promise<void>;
    onRemove: (id: string) => Promise<void>;
    onRemoveAll: (type: SavedSearch["type"]) => Promise<void>;
}

/** The columns as the user has set them up, by their ids. */
export interface SavedColumns {
    visibleColumns?: string[];
    pinnedColumns?: { left?: string[]; right?: string[] };
    columnWidths?: Record<string, number>;
}

export interface ExplorerColumnSettings {
    /** Read once, when the explorer mounts. */
    saved?: SavedColumns;
    /** Turns on the button that saves the columns. */
    onSave?: (columns: SavedColumns) => Promise<void>;
    /** Turns on the button that goes back to the default columns. */
    onReset?: () => Promise<void>;
}

/** For moving through the sets. */
export interface ExplorerSetNavigation {
    /** The open set and its parents, the open one first. Empty at the top level. Memoized. */
    path: { id: string; name: string }[];
    /** Undefined is the top level. */
    onOpen: (setId?: string) => void;
}

export interface ExplorerSets extends ExplorerSetNavigation {
    /** Turns on the "Set" tool: a new set in the open one. */
    onCreate?: (name: string) => Promise<void>;
    /** Turns on the "Move to set" action. Undefined is the top level. */
    onMove?: (rowIds: string[], setId?: string) => Promise<void>;
}

export interface ExplorerSort {
    columnId: string;
    direction: "asc" | "desc";
}

/** What the user has set up above and below the grid. It decides which rows to load. */
export interface ExplorerState {
    /** From 0. */
    page: number;
    pageSize: number;
    sort: ExplorerSort[];
    searchText: string;
    /** The filters that are on. */
    filterIds: string[];
    /** The one of the "Advanced" button. */
    advancedSearch?: AdvancedSearch;
    /** The saved advanced searches that are on, shown as chips. */
    savedSearchIds: string[];
}

/** The props all the explorers share. */
export interface EntityListProps<Entity extends object, EntitySet extends ExplorerSet> {
    /** Labels ("No Workflows Yet") and the CSS class. */
    entityName: string;
    /** One page. Memoized. */
    rows: ExplorerRow<Entity, EntitySet>[];
    isLoading: boolean;
    /** Memoized, or a module-level constant. */
    columns: ExplorerColumn<NoInfer<Entity>, NoInfer<EntitySet>>[];
    density?: "compact" | "standard" | "comfortable";
}

/** Of the explorers whose rows open. */
export interface OpenEntityProps<Entity extends object> {
    /** A click on a row that is not a set. */
    onOpen?: (entity: NoInfer<Entity>, event?: MouseEvent<HTMLElement>) => void;
}

/** Of the explorers with pages, sorting and sets. */
export interface PagedListProps<Entity extends object, EntitySet extends ExplorerSet>
    extends EntityListProps<Entity, EntitySet> {
    /** Of all the pages. */
    count: number;
    state: ExplorerState;
    /** Gets the fields that have changed, to merge into the state. */
    onStateChange: (changes: Partial<ExplorerState>) => void;
    /** Turns on sets: the breadcrumbs and the ".." row. */
    sets?: ExplorerSetNavigation;
}

/** Of the explorers with a search above the grid, and columns the user can set up. */
export interface SearchableListProps<Entity extends object, EntitySet extends ExplorerSet>
    extends PagedListProps<Entity, EntitySet> {
    filters?: ExplorerFilter[];
    /** Turns on the advanced search. */
    search?: ExplorerSearch;
    /** Turns on the search history, and saving of the advanced searches. */
    savedSearches?: ExplorerSavedSearches;
    columnSettings?: ExplorerColumnSettings;
    /**
     * Loads the whole document of a row when it is expanded, and again after `rows` have changed.
     * Memoized, or a module-level function. Default: the row's own entity is shown.
     */
    loadDetails?: (rowId: string) => Promise<object>;
    /** An action has failed. Default: an alert with the message. */
    onError?: (error: unknown, message: string) => void;
}

export interface EntityExplorerProps<Entity extends object, EntitySet extends ExplorerSet>
    extends SearchableListProps<Entity, EntitySet>,
        OpenEntityProps<Entity> {
    onReload: () => void;
    /** In the order they are shown. */
    actions?: ExplorerAction<NoInfer<Entity>, NoInfer<EntitySet>>[];
    tools?: ExplorerTool<NoInfer<Entity>, NoInfer<EntitySet>>[];
    sets?: ExplorerSets;
}

export interface EntityExplorerSelectProps<Entity extends object, EntitySet extends ExplorerSet>
    extends SearchableListProps<Entity, EntitySet> {
    /** What the user chooses, the other rows only show. Default: the entities. */
    selects?: "entities" | "sets";
    /** Gets the ids of the chosen rows, in the order they were chosen. */
    onSelect: (ids: string[]) => void | Promise<void>;
}

export interface EntityExplorerFixedProps<Entity extends object, EntitySet extends ExplorerSet>
    extends PagedListProps<Entity, EntitySet>,
        OpenEntityProps<Entity> {
    /** The height of this many rows. Default: all the height there is. */
    fixedRowCount?: number;
}

export interface EntityExplorerPreviewProps<Entity extends object, EntitySet extends ExplorerSet>
    extends EntityListProps<Entity, EntitySet>,
        OpenEntityProps<Entity> {
    /** The height of this many rows. */
    rowCount: number;
    /** A click on a set. */
    onOpenSet?: (set: NoInfer<EntitySet>, event?: MouseEvent<HTMLElement>) => void;
}
