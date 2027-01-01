import {
    getRow,
    openByName,
    openPage,
    selectRow,
    setMode,
    shouldShowAlert,
    shouldShowCount,
    shouldShowLastEvent,
    shouldShowNames,
    toggleFailingServer,
    toggleSlowServer,
} from "./helpers";

const getBreadcrumbs = () => cy.get('[data-tid="entity-set-breadcrumbs"]');

const typeNameOfNewSet = (text: string) => {
    cy.get("#toolname-createSet").click();
    cy.focused().should("have.id", "create-set-text-input").type(text);
};

const openTargets = () => {
    cy.get("#toolname-moveToSet").click();
    cy.get("#set-select-submit-button").should("be.disabled");
    cy.get("#set-select-auto-complete").click();
};

describe("EntityExplorer: moving through sets", () => {
    beforeEach(openPage);

    it("goes into a set, and out of it by the first row", () => {
        getBreadcrumbs().should("not.exist");
        openByName("Oxides");
        shouldShowNames(["..", "Perovskites", "Magnesium oxide", "Zinc oxide", "Hafnium oxide"]);
        openByName("Perovskites");
        shouldShowNames(["..", "Strontium titanate", "Barium titanate"]);

        openByName("..");
        getRow("Zinc oxide").should("exist");
        shouldShowLastEvent("");
    });

    it("shows the path to the open set, and leads out by it", () => {
        openByName("Oxides");
        openByName("Perovskites");
        getBreadcrumbs()
            .find("li:not([aria-hidden])")
            .should((items) => {
                expect([...items].map(({ innerText }) => innerText.trim())).to.deep.equal([
                    "Root",
                    "Oxides",
                    "Perovskites",
                ]);
            });

        cy.get('[data-tid="root"]').click();
        shouldShowCount("1–10 of 20");
        getBreadcrumbs().should("not.exist");
    });
});

describe("EntityExplorer: choosing sets", () => {
    beforeEach(() => {
        openPage();
        setMode("select-sets");
    });

    it("selects sets by their check marks, in any of them", () => {
        selectRow("Archive");
        selectRow("Oxides");
        cy.get("#toolname-selectItems").click();
        shouldShowLastEvent("Selected: set-archive, set-oxides");

        openByName("Oxides");
        selectRow("Perovskites");
        cy.get("#toolname-selectItems").click();
        shouldShowLastEvent("Selected: set-perovskites");
    });

    it("does not select an entity", () => {
        getRow("Silicon").find('input[type="checkbox"]').should("be.disabled");
        openByName("Silicon");
        cy.get("#toolname-selectItems").should("be.disabled");
    });
});

describe("EntityExplorer: creating a set", () => {
    beforeEach(openPage);

    it("creates it with a trimmed name, on Enter", () => {
        typeNameOfNewSet("   ");
        cy.get("#create-set-submit-button").should("be.disabled");
        cy.focused().type("Elements {enter}");

        cy.get("#create-set").should("not.exist");
        shouldShowCount("1–10 of 21");
        cy.get('.MuiDataGrid-row [data-field="name"]').first().should("have.text", "Elements");
    });

    it("can't be closed or submitted again while it is being created", () => {
        toggleSlowServer();
        typeNameOfNewSet("Elements{enter}");
        cy.get("#create-set-submit-button, #create-set-cancel-button").should("be.disabled");
        cy.get("#create-set-text-input").type("{enter}{esc}");
        cy.get("#create-set").should("be.visible");

        cy.get("#create-set").should("not.exist");
        shouldShowCount("1–10 of 21");
    });

    it("stays open with the name when it fails, and can be tried again", () => {
        toggleFailingServer();
        typeNameOfNewSet("Elements{enter}");
        shouldShowAlert("Failed: Create set");
        cy.get("#create-set-text-input").should("have.value", "Elements");
        cy.get("#create-set-submit-button").should("be.enabled");
        cy.get("#create-set-cancel-button").click();
        shouldShowCount("1–10 of 20");

        toggleFailingServer();
        typeNameOfNewSet("Elements{enter}");
        getRow("Elements").should("exist");
    });
});

describe("EntityExplorer: moving to a set", () => {
    beforeEach(openPage);

    it("moves the selected rows to another set", () => {
        selectRow("Oxides");
        selectRow("Silicon");
        openTargets();
        cy.get('[role="option"]').should("have.length", 1).and("have.text", "Archive").click();
        cy.get("#set-select-submit-button").click();

        cy.get("#set-select").should("not.exist");
        shouldShowCount("1–10 of 18");
        openByName("Archive");
        shouldShowNames(["..", "Oxides", "Silicon"]);
    });

    it("moves out of the open set", () => {
        openByName("Oxides");
        openByName("Perovskites");
        selectRow("Barium titanate");
        openTargets();
        cy.contains('[role="option"]', "..").click();
        cy.get("#set-select-submit-button").click();

        shouldShowNames(["..", "Strontium titanate"]);
        openByName("..");
        getRow("Barium titanate").should("exist");
    });
});
