import {
    getHeader,
    getRow,
    getRowMenu,
    openByName,
    openPage,
    openRowMenu,
    setMode,
    shouldShowCount,
    shouldShowLastEvent,
    toggleFailingServer,
    toggleSlowServer,
} from "./helpers";

/** The expanded "Silicon". */
const getDetails = () => cy.get('[data-tid="json-viewer-material-1"]');

const runInMenu = (name: string, action: string) => {
    openRowMenu(name);
    getRowMenu().contains(action).click();
};

describe("EntityExplorer: rows and pages", () => {
    beforeEach(openPage);

    it("shows the rows, with the text or the component of each column", () => {
        cy.get(".MuiDataGrid-row").should("have.length", 10);
        getRow("Silicon").within(() => {
            cy.get('[data-field="formula"]').should("have.text", "Si");
            cy.get('[data-field="tags"] .MuiChip-root').should("have.length", 2);
            cy.get('[data-field="status"] [aria-label="Ready to be used"]').should(
                "have.text",
                "ready",
            );
        });
        getHeader("Formula").should("exist");
        getHeader("ID").should("not.exist");
    });

    it("says that there are no rows, by the entity's name", () => {
        cy.get("#quick-search-autocomplete").type("no such material");
        cy.contains("No Materials Yet").should("be.visible");
    });

    it("marks the drafts", () => {
        getRow("Gold").should("have.class", "draft-row");
        getRow("Silicon").should("not.have.class", "draft-row");
    });

    it("sorts by a sortable column only, from the first page", () => {
        cy.get('[aria-label="Go to next page"]').click();
        shouldShowCount("11–20 of 20");

        getHeader("Name").click();
        shouldShowCount("1–10 of 20");
        cy.get(".MuiDataGrid-row").eq(2).should("contain.text", "Aluminum");
        getHeader("Name").click();
        cy.get(".MuiDataGrid-row").eq(2).should("contain.text", "Tungsten diselenide");

        getHeader("Formula").click();
        getHeader("Formula").should("have.attr", "aria-sort", "none");
        getHeader("Name").should("have.attr", "aria-sort", "descending");
    });

    it("goes through the pages and changes their size", () => {
        cy.get('[aria-label="Go to next page"]').click();
        shouldShowCount("11–20 of 20");
        getRow("Sodium chloride").should("exist");
        getRow("Silicon").should("not.exist");

        cy.get('.MuiTablePagination-root [role="combobox"]').click();
        cy.get('[role="option"][data-value="20"]').click();
        shouldShowCount("1–20 of 20");
        cy.get(".MuiDataGrid-row").should("have.length", 20);
    });

    it("stays on the saved page while its rows are loading", () => {
        cy.get('[aria-label="Go to next page"]').click();
        shouldShowCount("11–20 of 20");

        // The server answers when the clock goes on.
        cy.clock();
        cy.reload();
        shouldShowCount("11–20 of more than 20");
        cy.tick(1000);
        shouldShowCount("11–20 of 20");
        getRow("Sodium chloride").should("exist");
    });

    it("shows that the rows are loading", () => {
        cy.get(".explorer-loader").should("not.exist");
        toggleSlowServer();
        cy.get('[aria-label="Go to next page"]').click();
        cy.get(".explorer-loader").should("be.visible");
        getRow("Sodium chloride").should("exist");
        cy.get(".explorer-loader").should("not.exist");
    });

    it("opens a row on a click", () => {
        getRow("Graphene").find('[data-field="formula"]').click();
        shouldShowLastEvent("Opened: Graphene");
    });

    it("expands and collapses a row with its document", () => {
        runInMenu("Silicon", "Expand");
        getDetails().should("contain.text", "formula");

        runInMenu("Silicon", "Collapse");
        getDetails().should("not.exist");
    });

    it("loads the whole document of an expanded row, again after a reload of the list", () => {
        toggleSlowServer();
        runInMenu("Silicon", "Expand");
        getDetails().find('[role="progressbar"]').should("be.visible");
        getDetails().should("contain.text", "Only in the whole document");
        toggleSlowServer();

        runInMenu("Silicon", "Collapse");
        runInMenu("Silicon", "Expand");
        getDetails().find('[role="progressbar"]').should("not.exist");
        getDetails().should("contain.text", "Only in the whole document");

        getRow("Graphene").find('button[aria-label="Copy"]').click({ force: true });
        getRow("Graphene (copy)").should("exist");
        getDetails().should("contain.text", "Only in the whole document");
    });

    it("shows in the row that its document has not loaded, and tries again", () => {
        toggleFailingServer();
        runInMenu("Silicon", "Expand");
        getDetails().should("contain.text", "Failed to load");

        toggleFailingServer();
        runInMenu("Silicon", "Collapse");
        runInMenu("Silicon", "Expand");
        getDetails().should("contain.text", "Only in the whole document");
    });
});

describe("EntityExplorer: less than everything", () => {
    beforeEach(openPage);

    it("has exactly the fixed columns, without the toolbar and the actions", () => {
        setMode("fixed");

        cy.get("#quick-search, #datagrid-toolbar").should("not.exist");
        cy.get(".MuiDataGrid-columnHeader").should("have.length", 2);
        getHeader("Name").should("exist");
        getHeader("Created").should("exist");
        getRow("Silicon").rightclick();
        getRowMenu().should("not.exist");
    });

    it("opens the rows and the sets of a fixed list, and turns its pages", () => {
        setMode("fixed");

        openByName("Silicon");
        shouldShowLastEvent("Opened: Silicon");
        openByName("Oxides");
        getRow("Perovskites").should("exist");
        openByName("..");
        getRow("Silicon").should("exist");
        cy.get('[aria-label="Go to next page"]').click();
        shouldShowCount("11–20 of 20");
    });

    it("shows only the rows in a preview, and opens them", () => {
        setMode("preview");

        cy.get("#quick-search, #datagrid-toolbar, .MuiTablePagination-root").should("not.exist");
        openByName("Oxides");
        shouldShowLastEvent("Opened the set: Oxides");
        openByName("Silicon");
        shouldShowLastEvent("Opened: Silicon");
        // The header and 5 rows.
        cy.get(".explorer-height-controller").invoke("outerHeight").should("equal", 259);
    });
});
