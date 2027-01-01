import { getHeader, openPage, setMode, shouldShowLastEvent } from "./helpers";

const toggleColumns = (...titles: string[]) => {
    cy.get('[data-tid="explorer-toolbar-visible-columns"]').click();
    titles.forEach((title) => {
        cy.get("#explorer-columns-panel")
            .contains("label", new RegExp(`^${title}$`))
            .click();
    });
};

const getColumn = (id: string) => cy.get(`.MuiDataGrid-columnHeader[data-field="${id}"]`);

/// The explorer fits the columns to their content: from the grid's default width, 100.
const waitUntilFitted = () => getColumn("tags").invoke("outerWidth").should("not.equal", 100);

/// The page keeps the saved columns, and the explorer reads them when it is shown again.
const saveAndShowAgain = () => {
    cy.get('[data-test="save-explorer-settings"]').click();
    shouldShowLastEvent("Saved the columns");
    setMode("preview");
    cy.get("#datagrid-toolbar").should("not.exist");
    setMode("full");
    getHeader("Name").should("exist");
};

describe("EntityExplorer: columns", () => {
    beforeEach(openPage);

    it("keeps the columns the user has chosen and saved", () => {
        toggleColumns("ID", "Formula");
        getHeader("ID").should("exist");
        getHeader("Formula").should("not.exist");

        saveAndShowAgain();
        getHeader("ID").should("exist");
        getHeader("Tags").should("exist");
        getHeader("Formula").should("not.exist");
    });

    it("pins a column to either side by default, on the right before the actions", () => {
        cy.get(".MuiDataGrid-columnHeader--pinnedLeft").should("contain.text", "Name");
        cy.get(".MuiDataGrid-columnHeader--pinnedRight").should((headers) => {
            expect([...headers].map(({ dataset }) => dataset.field)).to.deep.equal([
                "status",
                "actions",
            ]);
        });
    });

    it("forgets the columns that are not saved", () => {
        toggleColumns("Formula");
        getHeader("Formula").should("not.exist");

        setMode("preview");
        cy.get("#datagrid-toolbar").should("not.exist");
        setMode("full");
        getHeader("Formula").should("exist");
    });

    it("keeps the width the user has given a column", () => {
        waitUntilFitted();
        getColumn("formula").then(([header]) => {
            const { right, top, width } = header.getBoundingClientRect();
            const start = { clientX: right, clientY: top + 5, button: 0, buttons: 1 };
            const end = { ...start, clientX: right + 80 };

            getColumn("formula")
                .find(".MuiDataGrid-columnSeparator--resizable")
                .trigger("mousedown", { ...start, force: true });
            cy.get("body").trigger("mousemove", end).trigger("mouseup", end);
            getColumn("formula")
                .invoke("outerWidth")
                .should("be.closeTo", width + 80, 2);

            // The grid ignores clicks for 100 ms after a drag.
            cy.wait(150);
            saveAndShowAgain();
            waitUntilFitted();
            getColumn("formula")
                .invoke("outerWidth")
                .should("be.closeTo", width + 80, 2);
        });
    });

    it("goes back to the default columns", () => {
        toggleColumns("ID", "Formula");
        saveAndShowAgain();

        cy.get('[data-test="reset-explorer-settings"]').click();
        getHeader("Formula").should("exist");
        getHeader("ID").should("not.exist");
    });
});
