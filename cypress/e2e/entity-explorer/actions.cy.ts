import {
    getHeader,
    getRow,
    getRowMenu,
    openByName,
    openPage,
    openRowMenu,
    selectRow,
    setMode,
    shouldShowAlert,
    shouldShowCount,
    shouldShowLastEvent,
    shouldShowNames,
    toggleFailingServer,
    toggleSlowServer,
} from "./helpers";

const shouldOffer = (ids: string[]) =>
    getRowMenu()
        .find('[role="menuitem"]')
        .should((items) => {
            expect([...items].map(({ id }) => id)).to.deep.equal(ids);
        });

const getCheckedRows = () => cy.get('.MuiDataGrid-row input[type="checkbox"]:checked');

describe("EntityExplorer: the actions of a row", () => {
    beforeEach(openPage);

    it("has a menu with the actions the row permits", () => {
        openRowMenu("Silicon");
        shouldOffer(["open", "copy", "expand", "collapse"]);
        getRowMenu().find("#copy").click();
        getRowMenu().should("not.exist");
        shouldShowCount("1–10 of 21");

        openRowMenu("Silicon (copy)");
        shouldOffer(["open", "copy", "expand", "collapse", "remove"]);
        getRowMenu().find("#remove").click();
        shouldShowCount("1–10 of 20");
        cy.contains("Silicon (copy)").should("not.exist");
        shouldShowLastEvent("");
    });

    it("opens the same menu on a right click", () => {
        getRow("Silicon").rightclick();
        shouldOffer(["open", "copy", "expand", "collapse"]);
        getRowMenu().find("#open").click();
        shouldShowLastEvent("Opened: Silicon");
    });

    it("runs the action of a button in the row without opening the row", () => {
        // Visible while the pointer is over the row, which Cypress does not move.
        getRow("Silicon").find('button[aria-label="Copy"]').click({ force: true });
        getRow("Silicon (copy)").should("exist");
        shouldShowLastEvent("");
    });

    it("has other actions for a set", () => {
        openRowMenu("Oxides");
        shouldOffer(["open", "removeSet"]);
        getRowMenu().find("#removeSet").click();
        shouldShowCount("1–10 of 23");
        getRow("Perovskites").should("exist");
    });

    it("has no menu for a row without actions", () => {
        openByName("Oxides");
        getRow("..").find('[aria-label="Actions"]').should("not.exist");
        getRow("..").rightclick();
        getRowMenu().should("not.exist");
    });
});

describe("EntityExplorer: the actions of the selected rows", () => {
    beforeEach(openPage);

    it("runs an action on them and clears the selection", () => {
        selectRow("Silicon");
        cy.contains("1 Material").should("be.visible");
        selectRow("Germanium");
        cy.contains("2 Materials").should("be.visible");

        cy.get("#toolname-copy").click();
        shouldShowCount("1–10 of 22");
        getRow("Silicon (copy)").should("exist");
        getRow("Germanium (copy)").should("exist");
        cy.contains("2 Materials").should("not.exist");
        getCheckedRows().should("not.exist");
    });

    it("offers only what every one of them permits", () => {
        selectRow("Germanium");
        cy.get("#toolname-remove").should("exist");
        selectRow("Silicon");
        cy.get("#toolname-remove").should("not.exist");
        cy.get("#toolname-copy").should("exist");
        selectRow("Oxides");
        cy.get("#toolname-copy").should("not.exist");
        cy.get("#toolname-moveToSet").should("exist");
    });

    it("keeps the selection and tells about the error when the action fails", () => {
        toggleFailingServer();
        selectRow("Silicon");
        cy.get("#toolname-copy").click();
        shouldShowAlert("Failed: Copy");
        getCheckedRows().should("have.length", 1);
        shouldShowCount("1–10 of 20");
    });
});

describe("EntityExplorer: tools", () => {
    beforeEach(openPage);

    it("disables the button of a tool while it runs", () => {
        toggleSlowServer();
        cy.get("#toolname-create").click();
        cy.get("#toolname-create").should("be.disabled");
        cy.get("#toolname-create").should("be.enabled");
        getRow("New material").should("exist");
    });

    it("tells that a tool has failed", () => {
        toggleFailingServer();
        cy.get("#toolname-create").click();
        shouldShowAlert("Failed: Create");
        cy.get("#toolname-create").should("be.enabled");
        cy.contains("New material").should("not.exist");
    });

    it("puts the tools with the same menu in one dropdown", () => {
        cy.get("#import-menu").should("have.length", 1).contains("Import").click();
        cy.get("#toolname-importPublic").should("be.visible");
        cy.get("#toolname-upload").click();
        getRow("Uploaded material").should("exist");
    });
});

describe("EntityExplorer: a choice", () => {
    beforeEach(() => {
        openPage();
        setMode("select");
    });

    it("gives the ids of the rows in the order they were chosen, and has no actions", () => {
        getHeader("Name").should("exist");
        getHeader("Actions").should("not.exist");
        cy.get("#toolname-selectItems").should("be.disabled");

        ["Aluminum", "Graphene", "Silicon", "Graphene"].forEach((name) => {
            getRow(name).find('[data-field="formula"]').click();
        });
        cy.get("#toolname-selectItems").click();
        shouldShowLastEvent("Selected: material-5, material-1");
        cy.get("#toolname-selectItems").should("be.disabled");
    });

    it("opens a set, which is no choice", () => {
        getRow("Oxides").find('input[type="checkbox"]').should("be.disabled");
        openByName("Oxides");
        shouldShowNames(["..", "Perovskites", "Magnesium oxide", "Zinc oxide", "Hafnium oxide"]);
        cy.get("#toolname-selectItems").should("be.disabled");
    });
});
