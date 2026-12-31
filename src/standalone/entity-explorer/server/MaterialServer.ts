import sift from "sift";

import type { ExplorerRow, ExplorerState } from "../../../mui-composed/components/entity-explorer";
import { type Material, type MaterialSet, MATERIAL_SETS, MATERIALS } from "./materials";

export type MaterialRow = ExplorerRow<Material, MaterialSet>;

export interface MaterialsQuery
    extends Pick<ExplorerState, "page" | "pageSize" | "sort" | "searchText" | "filterIds"> {
    setId?: string;
    /** MongoDB selectors: a row has to match all of them. */
    selectors: object[];
}

/** Stands in for an API: it keeps the materials in memory, answers later and can fail. */
export class MaterialServer {
    /** In milliseconds. */
    responseTime = 300;

    /** The lists still load. */
    isFailingChanges = false;

    /** How many lists it has been asked for. */
    listCount = 0;

    private materials = MATERIALS;

    private sets = MATERIAL_SETS;

    private lastId = 0;

    async list({ page, pageSize, sort, setId, ...search }: MaterialsQuery) {
        this.listCount += 1;
        await this.respond();

        const isMatching = createMatcher(search);
        const rows = [
            ...this.sets.filter((set) => set.parentId === setId && isMatching(set)).map(toSetRow),
            ...sortMaterials(
                this.materials.filter((item) => item.setId === setId && isMatching(item)),
                sort,
            ).map(toMaterialRow),
        ];

        return { rows: rows.slice(page * pageSize, (page + 1) * pageSize), count: rows.length };
    }

    /** The whole document of a material or a set, with what the list does not have. */
    async show(id: string) {
        await this.change();
        const item = [...this.materials, ...this.sets].find((candidate) => candidate.id === id);
        return { ...item, structure: "Only in the whole document" };
    }

    /** The set and its parents, the set first. */
    getPath(setId?: string): MaterialSet[] {
        const set = this.sets.find(({ id }) => id === setId);
        return set ? [set, ...this.getPath(set.parentId)] : [];
    }

    async create(name: string, setId?: string) {
        await this.change();
        this.materials = [
            {
                id: this.createId(),
                name,
                formula: "H",
                tags: [],
                createdAt: new Date().toISOString(),
                isPublic: false,
                isDraft: true,
                properties: [],
                setId,
            },
            ...this.materials,
        ];
    }

    async copy(ids: string[]) {
        await this.change();
        this.materials = [
            ...this.materials
                .filter(({ id }) => ids.includes(id))
                .map((item) => ({
                    ...item,
                    id: this.createId(),
                    name: `${item.name} (copy)`,
                    isPublic: false,
                })),
            ...this.materials,
        ];
    }

    async remove(ids: string[]) {
        await this.change();
        this.materials = this.materials.filter(({ id }) => !ids.includes(id));
    }

    async createSet(name: string, parentId?: string) {
        await this.change();
        this.sets = [{ id: this.createId(), name, parentId }, ...this.sets];
    }

    /** What is in the set goes to its parent. */
    async removeSet(setId: string) {
        const { parentId } = this.sets.find(({ id }) => id === setId) ?? {};
        await this.change();
        this.materials = this.materials.map((item) =>
            item.setId === setId ? { ...item, setId: parentId } : item,
        );
        this.sets = this.sets
            .filter(({ id }) => id !== setId)
            .map((set) => (set.parentId === setId ? { ...set, parentId } : set));
    }

    async move(ids: string[], setId?: string) {
        await this.change();
        this.materials = this.materials.map((item) =>
            ids.includes(item.id) ? { ...item, setId } : item,
        );
        this.sets = this.sets.map((set) =>
            ids.includes(set.id) ? { ...set, parentId: setId } : set,
        );
    }

    /** What any request but the list waits for. */
    async change() {
        await this.respond();

        if (this.isFailingChanges) {
            throw new Error("The server is set to fail");
        }
    }

    createId() {
        this.lastId += 1;
        return `new-${this.lastId}`;
    }

    private respond() {
        return new Promise((resolve) => {
            setTimeout(resolve, this.responseTime);
        });
    }
}

function createMatcher({
    searchText,
    filterIds,
    selectors,
}: Pick<MaterialsQuery, "searchText" | "filterIds" | "selectors">) {
    const matchesSelectors = selectors.map((selector) => sift(selector));

    return (item: Material | MaterialSet) =>
        item.name.toLowerCase().includes(searchText.toLowerCase()) &&
        (!filterIds.includes("drafts") || ("isDraft" in item && item.isDraft)) &&
        (!filterIds.includes("2d") || ("tags" in item && item.tags.includes("2D"))) &&
        matchesSelectors.every((matches) => matches(item));
}

function sortMaterials(materials: Material[], [sort]: ExplorerState["sort"]): Material[] {
    if (!sort) {
        return materials;
    }

    const field = sort.columnId === "createdAt" ? "createdAt" : "name";
    const sign = sort.direction === "asc" ? 1 : -1;

    return [...materials].sort((a, b) => sign * a[field].localeCompare(b[field]));
}

function toMaterialRow(entity: Material): MaterialRow {
    return {
        id: entity.id,
        isSet: false,
        entity,
        isDraft: entity.isDraft,
        permissions: {
            open: true,
            expand: true,
            collapse: true,
            copy: true,
            moveToSet: true,
            remove: !entity.isPublic,
            removeSet: true,
        },
    };
}

function toSetRow(entity: MaterialSet): MaterialRow {
    return {
        id: entity.id,
        isSet: true,
        entity,
        permissions: { open: true, copy: true, moveToSet: true, removeSet: true },
    };
}
