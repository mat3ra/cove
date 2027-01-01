export interface Material {
    id: string;
    name: string;
    formula: string;
    tags: string[];
    createdAt: string;
    /** Nobody may remove a public one. */
    isPublic: boolean;
    isDraft: boolean;
    /** Each has the fields of its kind. */
    properties: ({ name: "density"; value: number } | { name: "symmetry"; symbol: string })[];
    setId?: string;
}

export interface MaterialSet {
    id: string;
    name: string;
    parentId?: string;
}

export const MATERIAL_SETS: MaterialSet[] = [
    { id: "set-oxides", name: "Oxides" },
    { id: "set-perovskites", name: "Perovskites", parentId: "set-oxides" },
    { id: "set-archive", name: "Archive" },
];

type Sample = [name: string, formula: string, tags: string[], setId?: string];

const SAMPLES: Sample[] = [
    ["Silicon", "Si", ["semiconductor", "bulk"]],
    ["Germanium", "Ge", ["semiconductor", "bulk"]],
    ["Graphene", "C", ["2D", "semimetal"]],
    ["Diamond", "C", ["insulator", "bulk"]],
    ["Aluminum", "Al", ["metal", "bulk"]],
    ["Copper", "Cu", ["metal", "bulk"]],
    ["Gold", "Au", ["metal", "bulk"]],
    ["Gallium arsenide", "GaAs", ["semiconductor", "bulk"]],
    ["Gallium nitride", "GaN", ["semiconductor", "bulk"]],
    ["Indium phosphide", "InP", ["semiconductor", "bulk"]],
    ["Boron nitride", "BN", ["2D", "insulator"]],
    ["Molybdenum disulfide", "MoS2", ["2D", "semiconductor"]],
    ["Tungsten diselenide", "WSe2", ["2D", "semiconductor"]],
    ["Black phosphorus", "P", ["2D", "semiconductor"]],
    ["Nickel", "Ni", ["metal", "bulk"]],
    ["Iron", "Fe", ["metal", "bulk"]],
    ["Lead telluride", "PbTe", ["semiconductor", "bulk"]],
    ["Sodium chloride", "NaCl", ["insulator", "bulk"]],
    ["Magnesium oxide", "MgO", ["insulator", "bulk"], "set-oxides"],
    ["Zinc oxide", "ZnO", ["semiconductor", "bulk"], "set-oxides"],
    ["Hafnium oxide", "HfO2", ["insulator", "bulk"], "set-oxides"],
    ["Strontium titanate", "SrTiO3", ["insulator", "bulk"], "set-perovskites"],
    ["Barium titanate", "BaTiO3", ["insulator", "bulk"], "set-perovskites"],
];

/** One a day, from January 1, 2026. Every fourth is public, every seventh a draft. The density grows. */
export const MATERIALS: Material[] = SAMPLES.map(([name, formula, tags, setId], index) => ({
    id: `material-${index + 1}`,
    name,
    formula,
    tags,
    createdAt: new Date(Date.UTC(2026, 0, index + 1, 12)).toISOString(),
    isPublic: index % 4 === 0,
    isDraft: index % 7 === 6,
    properties: [
        { name: "density", value: index + 1 },
        { name: "symmetry", symbol: index % 2 ? "Fm-3m" : "P6/mmm" },
    ],
    setId,
}));
